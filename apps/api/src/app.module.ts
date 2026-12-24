import { Controller, Get, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Init1798000000000 } from './database/1-init';
import { Note } from './notes/note.entity';
import { NotesModule } from './notes/notes.module';
import { PopupModule } from './popup/popup.module';
import { Reminder } from './reminders/reminder.entity';
import { RemindersModule } from './reminders/reminders.module';
import { Settings } from './settings/settings.entity';
import { SettingsModule } from './settings/settings.module';
import { Task } from './tasks/task.entity';
import { TasksController } from './tasks/tasks.controller';
import { TasksService } from './tasks/tasks.service';

@Controller('api/health')
class HealthController {
  @Get()
  health() {
    return { app: 'to-do-app' };
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Task])],
  controllers: [TasksController],
  providers: [TasksService],
})
class TasksModule {}

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        type: 'postgres' as const,
        url: process.env.DATABASE_URL,
        entities: [Task, Reminder, Note, Settings],
        migrations: [Init1798000000000],
        migrationsRun: true,
        retryAttempts: 30,
        retryDelay: 2000,
      }),
    }),
    TasksModule,
    RemindersModule,
    NotesModule,
    SettingsModule,
    PopupModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
