import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { EstadoPedido } from '../entities/pedido.entity.js';

export class UpdateEstadoPedidoDto {
  @ApiProperty({ enum: EstadoPedido, example: EstadoPedido.CONFIRMADO })
  @IsEnum(EstadoPedido, { message: 'Estado de pedido no válido' })
  estado: EstadoPedido;
}