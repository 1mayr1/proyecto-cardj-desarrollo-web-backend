import { IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'usuario@cardj.com' })
  @IsEmail({}, { message: 'Debe ingresar un correo electrónico válido' })
  email: string;
}