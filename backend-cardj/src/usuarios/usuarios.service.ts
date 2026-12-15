import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import {
  Usuario,
  FortalezaPassword,
  RolUsuario,
} from './entities/usuario.entity.js';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { UpdateUsuarioDto } from './dto/update-usuario.dto.js';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
  ) {}

  evaluarFortalezaPassword(password: string): FortalezaPassword {
    let puntaje = 0;
    if (password.length >= 8) puntaje++;
    if (password.length >= 12) puntaje++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) puntaje++;
    if (/\d/.test(password)) puntaje++;
    if (/[^A-Za-z0-9]/.test(password)) puntaje++;

    if (puntaje >= 4) return FortalezaPassword.FUERTE;
    if (puntaje >= 2) return FortalezaPassword.INTERMEDIA;
    return FortalezaPassword.DEBIL;
  }

  private sanitizarUsuario(usuario: Usuario) {
    const {
      passwordHash,
      codigoRecuperacion,
      expiracionRecuperacion,
      ...datosSeguros
    } = usuario;
    return datosSeguros;
  }

  async create(createUsuarioDto: CreateUsuarioDto) {
    const emailNormalizado = createUsuarioDto.email.trim().toLowerCase();
    const existente = await this.usuarioRepository.findOne({
      where: { email: emailNormalizado },
    });

    if (existente) {
      throw new ConflictException('Ya existe un usuario registrado con ese correo');
    }

    const fortalezaPassword = this.evaluarFortalezaPassword(
      createUsuarioDto.password,
    );
    const passwordHash = await bcrypt.hash(createUsuarioDto.password, 10);

    const nuevoUsuario = this.usuarioRepository.create({
      nombre: createUsuarioDto.nombre.trim(),
      email: emailNormalizado,
      passwordHash,
      rol: createUsuarioDto.rol ?? RolUsuario.CLIENTE,
      fortalezaPassword,
      intentosFallidos: 0,
      bloqueadoHasta: null,
      activo: true,
    });

    const guardado = await this.usuarioRepository.save(nuevoUsuario);
    return this.sanitizarUsuario(guardado);
  }

  async findAll(incluirInactivos = false) {
    const usuarios = incluirInactivos
      ? await this.usuarioRepository.find({ order: { id: 'DESC' } })
      : await this.usuarioRepository.find({
          where: { activo: true },
          order: { id: 'DESC' },
        });

    return usuarios.map((u) => this.sanitizarUsuario(u));
  }

  async findOne(id: number) {
    const usuario = await this.usuarioRepository.findOne({ where: { id } });
    if (!usuario) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
    return this.sanitizarUsuario(usuario);
  }

  async findByIdEntidad(id: number): Promise<Usuario | null> {
    return await this.usuarioRepository.findOne({ where: { id } });
  }

  async findByEmailConPassword(email: string): Promise<Usuario | null> {
    return await this.usuarioRepository.findOne({
      where: { email: email.trim().toLowerCase() },
    });
  }

  async update(id: number, updateUsuarioDto: UpdateUsuarioDto) {
    const usuario = await this.usuarioRepository.findOne({ where: { id } });
    if (!usuario) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    if (updateUsuarioDto.email) {
      const emailNormalizado = updateUsuarioDto.email.trim().toLowerCase();
      const duplicado = await this.usuarioRepository.findOne({
        where: { email: emailNormalizado },
      });
      if (duplicado && duplicado.id !== id) {
        throw new ConflictException('Ese correo ya está en uso por otro usuario');
      }
      usuario.email = emailNormalizado;
    }

    if (updateUsuarioDto.nombre !== undefined) {
      usuario.nombre = updateUsuarioDto.nombre.trim();
    }

    if (updateUsuarioDto.rol !== undefined) {
      usuario.rol = updateUsuarioDto.rol;
    }

    const actualizado = await this.usuarioRepository.save(usuario);
    return this.sanitizarUsuario(actualizado);
  }

  async remove(id: number) {
    const usuario = await this.usuarioRepository.findOne({ where: { id } });
    if (!usuario) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    usuario.activo = false;
    const guardado = await this.usuarioRepository.save(usuario);
    return {
      message: `Usuario #${id} desactivado correctamente`,
      usuario: this.sanitizarUsuario(guardado),
    };
  }

  async registrarIntentoFallido(usuario: Usuario, minutosBloqueo = 5): Promise<Usuario> {
    usuario.intentosFallidos += 1;
    if (usuario.intentosFallidos >= 3) {
      usuario.bloqueadoHasta = new Date(Date.now() + minutosBloqueo * 60 * 1000);
    }
    return await this.usuarioRepository.save(usuario);
  }

  async resetearSeguridadLogin(usuario: Usuario): Promise<Usuario> {
    usuario.intentosFallidos = 0;
    usuario.bloqueadoHasta = null;
    return await this.usuarioRepository.save(usuario);
  }

  async guardarCodigoRecuperacion(
    usuario: Usuario,
    codigo: string,
    minutosVigencia = 15,
  ): Promise<Usuario> {
    usuario.codigoRecuperacion = codigo;
    usuario.expiracionRecuperacion = new Date(
      Date.now() + minutosVigencia * 60 * 1000,
    );
    return await this.usuarioRepository.save(usuario);
  }

  async actualizarPassword(usuario: Usuario, nuevaPassword: string): Promise<Usuario> {
    usuario.passwordHash = await bcrypt.hash(nuevaPassword, 10);
    usuario.fortalezaPassword = this.evaluarFortalezaPassword(nuevaPassword);
    usuario.codigoRecuperacion = null;
    usuario.expiracionRecuperacion = null;
    usuario.intentosFallidos = 0;
    usuario.bloqueadoHasta = null;
    return await this.usuarioRepository.save(usuario);
  }
}