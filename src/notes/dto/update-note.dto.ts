import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateNoteDto {
  @ApiPropertyOptional({ example: 'Mi nota' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  title?: string;

  @ApiPropertyOptional({ example: 'Contenido de prueba' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  content?: string;
}