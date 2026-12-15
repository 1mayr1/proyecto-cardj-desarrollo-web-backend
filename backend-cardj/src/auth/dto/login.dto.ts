import { IsEmail, IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'rosleny@cardj.bo' })
  @IsEmail({}, { message: 'Debe ingresar un correo válido' })
  email: string;

  @ApiProperty({ example: 'ClaveSegura#2026' })
  @IsString()
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  password: string;
}