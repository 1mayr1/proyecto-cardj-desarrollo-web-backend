import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import type { Request } from 'express';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { LogsAccesoService } from '../logs-acceso/logs-acceso.service.js';
import { EventoAcceso } from '../logs-acceso/entities/log-acceso.entity.js';
import { LoginDto } from './dto/login.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import * as nodemailer from 'nodemailer';

@Injectable()
export class AuthService {
  private readonly MAX_INTENTOS = 3;
  private readonly MINUTOS_BLOQUEO = 5;

  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly jwtService: JwtService,
    private readonly logsAccesoService: LogsAccesoService,
  ) {}

  async login(loginDto: LoginDto, req?: Request) {
    const emailNormalizado = loginDto.email.trim().toLowerCase();
    const usuario = await this.usuariosService.findByEmailConPassword(emailNormalizado);

    if (!usuario) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (!usuario.activo) {
      throw new ForbiddenException('La cuenta se encuentra desactivada');
    }

    if (usuario.bloqueadoHasta && new Date() < new Date(usuario.bloqueadoHasta)) {
      const minutosRestantes = Math.ceil(
        (new Date(usuario.bloqueadoHasta).getTime() - Date.now()) / 60000,
      );
      throw new ForbiddenException(
        `Cuenta bloqueada temporalmente por exceder los ${this.MAX_INTENTOS} intentos fallidos. Intenta de nuevo en ${minutosRestantes} minuto(s).`,
      );
    }

    if (usuario.bloqueadoHasta && new Date() >= new Date(usuario.bloqueadoHasta)) {
      await this.usuariosService.resetearSeguridadLogin(usuario);
    }

    const passwordValida = await bcrypt.compare(loginDto.password, usuario.passwordHash);

    if (!passwordValida) {
      const actualizado = await this.usuariosService.registrarIntentoFallido(
        usuario,
        this.MINUTOS_BLOQUEO,
      );

      if (actualizado.intentosFallidos >= this.MAX_INTENTOS) {
        throw new ForbiddenException(
          `Has alcanzado el límite de ${this.MAX_INTENTOS} intentos fallidos. Tu cuenta queda bloqueada por ${this.MINUTOS_BLOQUEO} minutos.`,
        );
      }

      const restantes = this.MAX_INTENTOS - actualizado.intentosFallidos;
      throw new UnauthorizedException(
        `Contraseña incorrecta. Te quedan ${restantes} intento(s) antes del bloqueo temporal.`,
      );
    }

    await this.usuariosService.resetearSeguridadLogin(usuario);

    await this.logsAccesoService.registrarEvento({
      evento: EventoAcceso.INGRESO,
      emailUsuario: usuario.email,
      usuario,
      req,
    });

    const payload = {
      sub: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      message: 'Inicio de sesión exitoso',
      accessToken,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        telefono: usuario.telefono,
        rol: usuario.rol,
        fortalezaPassword: usuario.fortalezaPassword,
      },
    };
  }

  async logout(params: { email?: string; usuarioJwt?: { id: number; email: string } }, req?: Request) {
    const emailObjetivo = params.usuarioJwt?.email || params.email;

    if (!emailObjetivo) {
      throw new BadRequestException('Debes enviar un token válido o el correo del usuario');
    }

    const usuario = await this.usuariosService.findByEmailConPassword(emailObjetivo);

    await this.logsAccesoService.registrarEvento({
      evento: EventoAcceso.SALIDA,
      emailUsuario: emailObjetivo.trim().toLowerCase(),
      usuario: usuario ?? null,
      req,
    });

    return {
      message: 'Sesión cerrada y evento de salida registrado',
    };
  }

  // 2. Reemplaza únicamente tu método forgotPassword por este:
  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const emailNormalizado = forgotPasswordDto.email.trim().toLowerCase();
    const usuario = await this.usuariosService.findByEmailConPassword(emailNormalizado);

    if (!usuario) {
      throw new NotFoundException('No existe un usuario registrado con ese correo');
    }

    const codigo = Math.floor(100000 + Math.random() * 900000).toString();
    await this.usuariosService.guardarCodigoRecuperacion(usuario, codigo, 15);

    // Configurar el transportador de Gmail
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    // Enviar el correo real
    await transporter.sendMail({
      from: `"CARDJ Taller & Diseño" <${process.env.MAIL_USER}>`,
      to: emailNormalizado,
      subject: 'Código de recuperación de contraseña - CARDJ',
      html: `
        <div style="font-family: Arial, sans-serif; color: #442D1C; padding: 20px;">
          <h2>Recuperación de contraseña</h2>
          <p>Hola ${usuario.nombre || ''}, solicitaste restablecer tu contraseña en CARDJ.</p>
          <p>Tu código de verificación es:</p>
          <h1 style="letter-spacing: 6px; color: #743014;">${codigo}</h1>
          <p>Este código es válido por <strong>15 minutos</strong>.</p>
          <p style="font-size: 12px; color: #84592B;">Si no solicitaste este cambio, puedes ignorar este correo.</p>
        </div>
      `,
    });

    return {
      message: 'Hemos enviado un código de recuperación a tu correo electrónico. Válido por 15 minutos.',
    };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const emailNormalizado = resetPasswordDto.email.trim().toLowerCase();
    const usuario = await this.usuariosService.findByEmailConPassword(emailNormalizado);

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (
      !usuario.codigoRecuperacion ||
      usuario.codigoRecuperacion !== resetPasswordDto.codigo.trim()
    ) {
      throw new BadRequestException('El código de recuperación es inválido');
    }

    if (
      !usuario.expiracionRecuperacion ||
      new Date() > new Date(usuario.expiracionRecuperacion)
    ) {
      throw new BadRequestException('El código de recuperación ha expirado');
    }

    await this.usuariosService.actualizarPassword(
      usuario,
      resetPasswordDto.nuevaPassword,
    );

    return {
      message: 'Contraseña actualizada correctamente. Ya puedes iniciar sesión.',
    };
  }
}