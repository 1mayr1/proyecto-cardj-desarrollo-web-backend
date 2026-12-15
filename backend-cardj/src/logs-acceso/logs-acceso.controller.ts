import { Controller, Get, Query, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { LogsAccesoService } from './logs-acceso.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorador.js';
import { RolUsuario } from '../usuarios/entities/usuario.entity.js';

@ApiTags('Logs de Acceso')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RolUsuario.ADMIN)
@Controller('logs-acceso')
export class LogsAccesoController {
  constructor(private readonly logsAccesoService: LogsAccesoService) {}

  @Get()
  @ApiOperation({ summary: 'Consultar historial de ingresos y salidas (Solo ADMIN)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 100 })
  findAll(
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    return this.logsAccesoService.findAll(limit ?? 100);
  }
}