import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Req,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { PedidosService } from './pedidos.service.js';
import { CreatePedidoDto } from './dto/create-pedido.dto.js';
import { UpdateEstadoPedidoDto } from './dto/update-estado-pedido.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorador.js';
import { RolUsuario } from '../usuarios/entities/usuario.entity.js';

@ApiTags('Pedidos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('pedidos')
export class PedidosController {
  constructor(private readonly pedidosService: PedidosService) {}

  @Post()
  @ApiOperation({ summary: 'Crear un pedido validando stock, calculando total y descontando inventario' })
  create(@Body() createPedidoDto: CreatePedidoDto, @Req() req: Request) {
    const usuarioJwt = (req as Request & { user?: { id: number } }).user;
    return this.pedidosService.create(createPedidoDto, usuarioJwt?.id);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los pedidos con sus detalles' })
  findAll() {
    return this.pedidosService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar un pedido por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.pedidosService.findOne(id);
  }

  @Patch(':id/estado')
  @Roles(RolUsuario.ADMIN)
  @ApiOperation({ summary: 'Actualizar el estado de un pedido (Solo ADMIN)' })
  updateEstado(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEstadoDto: UpdateEstadoPedidoDto,
  ) {
    return this.pedidosService.updateEstado(id, updateEstadoDto);
  }
}