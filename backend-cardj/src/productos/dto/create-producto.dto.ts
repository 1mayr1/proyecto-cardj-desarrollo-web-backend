import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  Min,
  IsInt,
  MaxLength,
  IsBoolean,
  IsArray,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductoDto {
  @ApiProperty({ example: 'Pantalones' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre del producto es obligatorio' })
  @MaxLength(150)
  nombre: string;

  @ApiPropertyOptional({ example: 'Pantalón deportivo con cintura marcada y pretina' })
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiProperty({ example: 'Hombres' })
  @IsString()
  @IsNotEmpty({ message: 'La categoría es obligatoria' })
  @MaxLength(80)
  categoria: string;

  @ApiProperty({ example: 120 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'El precio debe ser un número válido' })
  @Min(0, { message: 'El precio no puede ser negativo' })
  precio: number;

  @ApiProperty({ example: 15 })
  @Type(() => Number)
  @IsInt({ message: 'El stock debe ser un número entero' })
  @Min(0, { message: 'El stock no puede ser negativo' })
  stock: number;

  @ApiPropertyOptional({ example: 'Algodón orgánico con caída fluida' })
  @IsOptional()
  @IsString()
  tela?: string;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  esNovedad?: boolean;

  @ApiPropertyOptional({ example: ['S', 'M', 'L', 'XL'] })
  @IsOptional()
  @IsArray()
  tallas?: string[];

  @ApiPropertyOptional({ example: ['Toasted Caramel', 'Spiced Wine'] })
  @IsOptional()
  colores?: string[] | string;

  @ApiPropertyOptional({ example: 'https://ejemplo.com/prenda.jpg' })
  @IsOptional()
  @IsString()
  imagen?: string;

  @ApiPropertyOptional({ example: 'https://ejemplo.com/prenda.jpg' })
  @IsOptional()
  @IsString()
  imagenUrl?: string;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}