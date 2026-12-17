import {
  IsString,
  IsNotEmpty,
  IsEmail,
  MinLength,
  MaxLength,
  IsEnum,
  IsOptional,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RolUsuario } from '../entities/usuario.entity.js';

export class CreateUsuarioDto {
  @ApiProperty({ example: 'Maria Martinez' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MaxLength(120)
  nombre: string;

  @ApiProperty({ example: 'usuario@cardj.com' })
  @IsEmail({}, { message: 'Debe ser un correo electrónico válido' })
  @MaxLength(150)
  email: string;

  @ApiPropertyOptional({ example: '70000000' })
  @IsOptional()
  @IsString()
  @MaxLength(8, { message: 'El teléfono no puede superar los 8 caracteres' })
  telefono?: string;

  @ApiProperty({ example: 'clave#2026', minLength: 6 })
  @IsString()
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  @MaxLength(100)
  password: string;

  @ApiPropertyOptional({ enum: RolUsuario, default: RolUsuario.CLIENTE })
  @IsOptional()
  @IsEnum(RolUsuario, { message: 'El rol debe ser ADMIN o CLIENTE' })
  rol?: RolUsuario;
}