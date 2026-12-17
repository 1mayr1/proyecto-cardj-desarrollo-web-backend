import { IsEmail, IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'usuario@cardj.com' })
  @IsEmail({}, { message: 'Debe ingresar un correo válido' })
  email: string;

  @ApiProperty({ example: 'ClaveSegura#123' })
  @IsString()
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  password: string;
}