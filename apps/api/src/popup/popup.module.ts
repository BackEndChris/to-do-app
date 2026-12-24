import { Controller, Get, Module, Query } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TodayPipe } from '../common/today.pipe';
import { RemindersModule, RemindersService } from '../reminders/reminders.module';
import { Task } from '../tasks/task.entity';
import { TasksService } from '../tasks/tasks.service';

const SHOWN = 5;

@Controller('api/popup')
export class PopupController {
  constructor(
    private readonly tasks: TasksService,
    private readonly reminders: RemindersService,
  ) {}

  @Get()
  async summary(@Query('today', TodayPipe) today: string) {
    const open = (await this.tasks.grouped(today)).today.filter((t) => !t.done);
    const reminders = (await this.reminders.list(today)).filter((r) => r.active);
    return { tasks: open.slice(0, SHOWN), more: Math.max(0, open.length - SHOWN), reminders };
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Task]), RemindersModule],
  controllers: [PopupController],
  providers: [TasksService],
})
export class PopupModule {}
