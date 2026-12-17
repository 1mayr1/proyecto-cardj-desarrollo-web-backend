import { IsEmail, IsString, MinLength, MaxLength, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordDto {
  @ApiProperty({ example: 'usuario@cardj.com' })
  @IsEmail({}, { message: 'Debe ingresar un correo electrónico válido' })
  email: string;

  @ApiProperty({ example: '482910' })
  @IsString()
  @IsNotEmpty({ message: 'El código de recuperación es obligatorio' })
  codigo: string;

  @ApiProperty({ example: 'NuevaClaveSegura#2026', minLength: 6 })
  @IsString()
  @MinLength(6, { message: 'La nueva contraseña debe tener al menos 6 caracteres' })
  @MaxLength(100)
  nuevaPassword: string;
}