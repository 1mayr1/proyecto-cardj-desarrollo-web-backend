import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LogAcceso } from './entities/log-acceso.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { LogsAccesoService } from './logs-acceso.service.js';
import { LogsAccesoController } from './logs-acceso.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([LogAcceso, Usuario])],
  controllers: [LogsAccesoController],
  providers: [LogsAccesoService],
  exports: [LogsAccesoService, TypeOrmModule],
})
export class LogsAccesoModule {}