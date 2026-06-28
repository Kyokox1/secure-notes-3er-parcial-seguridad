import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Note } from './note.entity';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';

@Injectable()
export class NotesService {
  constructor(
    @InjectRepository(Note)
    private readonly repo: Repository<Note>,
  ) {}

  create(ownerId: string, dto: CreateNoteDto): Promise<Note> {
  const note = this.repo.create({ ...dto, ownerId });
  return this.repo.save(note);
}

  findAll(ownerId: string): Promise<Note[]> {
    return this.repo.find({ where: { ownerId } });
  }

  async findOne(id: string, ownerId: string): Promise<Note> {
    const note = await this.repo.findOne({ where: { id, ownerId } });
    if (!note) throw new NotFoundException();
    return note;
  }

  async update(id: string, ownerId: string, dto: UpdateNoteDto): Promise<Note> {
    const note = await this.findOne(id, ownerId);
    Object.assign(note, dto);
    return this.repo.save(note);
  }

  async remove(id: string, ownerId: string): Promise<void> {
    const note = await this.findOne(id, ownerId);
    await this.repo.remove(note);
  }
}