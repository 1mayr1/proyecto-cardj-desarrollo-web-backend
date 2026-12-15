import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { Request } from 'express';
import { LogAcceso, EventoAcceso } from './entities/log-acceso.entity.js';
import type { Usuario } from '../usuarios/entities/usuario.entity.js';

@Injectable()
export class LogsAccesoService {
  constructor(
    @InjectRepository(LogAcceso)
    private readonly logRepository: Repository<LogAcceso>,
  ) {}

  private extraerIp(req?: Request): string {
    if (!req) return 'desconocida';
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.length > 0) {
      return forwarded.split(',')[0].trim();
    }
    return req.ip || req.socket?.remoteAddress || '127.0.0.1';
  }

  private extraerBrowser(req?: Request): string {
    if (!req) return 'desconocido';
    const ua = req.headers['user-agent'];
    return typeof ua === 'string' && ua.length > 0 ? ua.slice(0, 255) : 'desconocido';  
  }

  async registrarEvento(params: {
    evento: EventoAcceso;
    emailUsuario: string;
    usuario?: Usuario | null;
    req?: Request;
  }): Promise<LogAcceso> {
    const log = this.logRepository.create({
      evento: params.evento,
      emailUsuario: params.emailUsuario.trim().toLowerCase(),
      usuario: params.usuario ?? null,
      ip: this.extraerIp(params.req),
      browser: this.extraerBrowser(params.req),
    });

    return await this.logRepository.save(log);
  }

  async findAll(limit = 100): Promise<LogAcceso[]> {
    return await this.logRepository.find({
      order: { fechaHora: 'DESC' },
      take: limit,
    });
  }
}