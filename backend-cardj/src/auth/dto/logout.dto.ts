import { IsEmail, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class LogoutDto {
  @ApiPropertyOptional({ example: 'rosleny@cardj.bo' })
  @IsOptional()
  @IsEmail({}, { message: 'Debe ser un correo válido si se especifica' })
  email?: string;
}