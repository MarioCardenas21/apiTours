import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  nombre: string;       // ← ahora es requerido

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;
}
