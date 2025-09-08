import { IsString, IsNotEmpty, MaxLength, IsOptional, IsNumber, Min, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateTourDto {
  @IsString() @IsNotEmpty() @MaxLength(120)
  nombre: string;

  @IsString() @IsNotEmpty() @MaxLength(120)
  destino: string;

  @IsOptional() @IsString()
  descripcion?: string;

  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 2 }) @Min(0)
  precio: number;

  @IsDateString()
  fecha_inicio: string;
}
