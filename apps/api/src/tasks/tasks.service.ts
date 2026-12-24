import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, MoreThan, Or, Equal, Repository } from 'typeorm';
import { groupTasks } from './group';
import { CreateTaskDto, UpdateTaskDto } from './task.dto';
import { Task } from './task.entity';

@Injectable()
export class TasksService {
  constructor(@InjectRepository(Task) private readonly tasks: Repository<Task>) {}

  async grouped(today: string) {
    // Open tasks, tasks finished today, and future tasks; old finished ones are not loaded.
    const rows = await this.tasks.find({
      where: [{ completedOn: Or(IsNull(), Equal(today)) }, { dueDate: MoreThan(today) }],
    });
    return groupTasks(rows, today);
  }

  create(dto: CreateTaskDto) {
    return this.tasks.save(this.tasks.create({ ...dto, completedOn: null }));
  }

  async update(id: number, { done, ...changes }: UpdateTaskDto, today: string) {
    const task = await this.tasks.findOneBy({ id });
    if (!task) throw new NotFoundException();
    Object.assign(task, changes);
    if (done !== undefined) task.completedOn = done ? (task.completedOn ?? today) : null;
    return this.tasks.save(task);
  }

  async remove(id: number) {
    const { affected } = await this.tasks.delete(id);
    if (!affected) throw new NotFoundException();
  }
}
