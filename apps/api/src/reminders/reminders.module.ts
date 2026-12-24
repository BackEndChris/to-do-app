import { Body, Controller, Delete, Get, HttpCode, Injectable, Module, NotFoundException, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { IsIn, IsInt, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { Repository } from 'typeorm';
import { IsDate } from '../common/is-date';
import { Optional } from '../common/optional';
import { TodayPipe } from '../common/today.pipe';
import { trim } from '../tasks/task.dto';
import { toReminderView } from './occurrence';
import { Reminder, REPEATS, Repeat } from './reminder.entity';

export class CreateReminderDto {
  @trim() @IsString() @MinLength(1) @MaxLength(300)
  title: string;

  @IsDate()
  date: string;

  @Optional() @IsIn(REPEATS)
  repeat?: Repeat;

  @Optional() @IsInt() @Min(0) @Max(30)
  leadDays?: number;
}

export class UpdateReminderDto {
  @Optional() @trim() @IsString() @MinLength(1) @MaxLength(300)
  title?: string;

  @Optional() @IsDate()
  date?: string;

  @Optional() @IsIn(REPEATS)
  repeat?: Repeat;

  @Optional() @IsInt() @Min(0) @Max(30)
  leadDays?: number;
}

@Injectable()
export class RemindersService {
  constructor(@InjectRepository(Reminder) private readonly reminders: Repository<Reminder>) {}

  /** Soonest first; one-off reminders that are over come last. */
  async list(today: string) {
    const views = (await this.reminders.find()).map((r) => toReminderView(r, today));
    return views.sort((a, b) => (a.daysUntil ?? Infinity) - (b.daysUntil ?? Infinity) || a.id - b.id);
  }

  create(dto: CreateReminderDto) {
    return this.reminders.save(this.reminders.create(dto));
  }

  async update(id: number, dto: UpdateReminderDto) {
    const reminder = await this.reminders.findOneBy({ id });
    if (!reminder) throw new NotFoundException();
    return this.reminders.save(Object.assign(reminder, dto));
  }

  async remove(id: number) {
    const { affected } = await this.reminders.delete(id);
    if (!affected) throw new NotFoundException();
  }
}

@Controller('api/reminders')
export class RemindersController {
  constructor(private readonly reminders: RemindersService) {}

  @Get()
  list(@Query('today', TodayPipe) today: string) {
    return this.reminders.list(today);
  }

  @Post()
  create(@Body() dto: CreateReminderDto) {
    return this.reminders.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateReminderDto) {
    return this.reminders.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.reminders.remove(id);
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Reminder])],
  controllers: [RemindersController],
  providers: [RemindersService],
  exports: [RemindersService],
})
export class RemindersModule {}
