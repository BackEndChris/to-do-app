import { Body, Controller, Delete, Get, HttpCode, Module, NotFoundException, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { IsString, MaxLength } from 'class-validator';
import { Repository } from 'typeorm';
import { Optional } from '../common/optional';
import { Note } from './note.entity';

export class NoteDto {
  @Optional() @IsString() @MaxLength(300)
  title?: string;

  @Optional() @IsString() @MaxLength(100_000)
  body?: string;
}

@Controller('api/notes')
export class NotesController {
  constructor(@InjectRepository(Note) private readonly notes: Repository<Note>) {}

  @Get()
  list() {
    return this.notes.find({ order: { updatedAt: 'DESC' } });
  }

  @Post()
  create(@Body() dto: NoteDto) {
    return this.notes.save(this.notes.create(dto));
  }

  @Patch(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: NoteDto) {
    const note = await this.notes.findOneBy({ id });
    if (!note) throw new NotFoundException();
    return this.notes.save(Object.assign(note, dto));
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number) {
    const { affected } = await this.notes.delete(id);
    if (!affected) throw new NotFoundException();
  }
}

@Module({ imports: [TypeOrmModule.forFeature([Note])], controllers: [NotesController] })
export class NotesModule {}
