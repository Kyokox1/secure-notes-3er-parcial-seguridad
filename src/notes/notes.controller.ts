import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { NotesService } from './notes.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { GetCurrentUser } from '../auth/decorators/get-current-user.decorator';

@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('notes')
export class NotesController {
  constructor(private readonly notes: NotesService) {}

  @Post()
  create(
    @GetCurrentUser('sub') userId: string,
    @Body() dto: CreateNoteDto,
  ) {
    return this.notes.create(userId, dto);
  }

  @Get()
  findAll(@GetCurrentUser('sub') userId: string) {
    return this.notes.findAll(userId);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @GetCurrentUser('sub') userId: string,
  ) {
    return this.notes.findOne(id, userId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @GetCurrentUser('sub') userId: string,
    @Body() dto: UpdateNoteDto,
  ) {
    return this.notes.update(id, userId, dto);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  remove(
    @Param('id') id: string,
    @GetCurrentUser('sub') userId: string,
  ) {
    return this.notes.remove(id, userId);
  }
}