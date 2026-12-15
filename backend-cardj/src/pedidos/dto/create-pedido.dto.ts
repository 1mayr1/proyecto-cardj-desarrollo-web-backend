import {
  IsInt,
  Min,
  IsArray,
  ValidateNested,
  ArrayMinSize,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ItemPedidoDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt({ message: 'El productoId debe ser un número entero' })
  @Min(1, { message: 'El productoId debe ser mayor a 0' })
  productoId: number;

  @ApiProperty({ example: 2 })
  @Type(() => Number)
  @IsInt({ message: 'La cantidad debe ser un número entero' })
  @Min(1, { message: 'La cantidad debe ser al menos 1' })
  cantidad: number;
}

export class CreatePedidoDto {
  @ApiPropertyOptional({
    example: 1,
    description: 'ID del usuario (opcional si se envía un token JWT válido)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El usuarioId debe ser un número entero' })
  @Min(1)
  usuarioId?: number;

  @ApiProperty({
    type: [ItemPedidoDto],
    example: [{ productoId: 1, cantidad: 2 }],
  })
  @IsArray({ message: 'Los items deben ser un arreglo' })
  @ArrayMinSize(1, { message: 'El pedido debe contener al menos un producto' })
  @ValidateNested({ each: true })
  @Type(() => ItemPedidoDto)
  items: ItemPedidoDto[];
}