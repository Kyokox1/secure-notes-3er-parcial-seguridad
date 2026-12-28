import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreateNoteDto {
  @ApiProperty({ example: 'Mi nota' })
  @IsString()
  @MinLength(1)
  title: string;

  @ApiProperty({ example: 'Contenido de prueba' })
  @IsString()
  @MinLength(1)
  content: string;
}