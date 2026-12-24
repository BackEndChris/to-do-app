import { addDays } from '../common/dates';
import type { Task } from './task.entity';

export interface TaskView {
  id: number;
  title: string;
  note: string;
  dueDate: string;
  done: boolean;
  carriedOver: boolean;
}

export interface TaskGroups {
  today: TaskView[];
  tomorrow: TaskView[];
  later: TaskView[];
}

export function groupTasks(tasks: Task[], today: string): TaskGroups {
  const tomorrow = addDays(today, 1);
  const groups: TaskGroups = { today: [], tomorrow: [], later: [] };
  const sorted = [...tasks].sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.id - b.id);

  for (const { id, title, note, dueDate, completedOn } of sorted) {
    const done = completedOn !== null;
    const view = { id, title, note, dueDate, done, carriedOver: !done && dueDate < today };
    if (dueDate <= today) {
      // Finished tasks stay visible for the rest of the day they were checked off.
      if (!done || completedOn === today) groups.today.push(view);
    } else {
      groups[dueDate === tomorrow ? 'tomorrow' : 'later'].push(view);
    }
  }
  return groups;
}
