import { groupTasks } from './group';
import type { Task } from './task.entity';

const task = (id: number, dueDate: string, completedOn: string | null = null): Task => ({
  id,
  title: `Task ${id}`,
  note: '',
  dueDate,
  completedOn,
  createdAt: new Date(0),
});

const ids = (list: { id: number }[]) => list.map((t) => t.id);

describe('groupTasks', () => {
  const today = '2030-03-10';

  it('splits tasks into today, tomorrow and later', () => {
    const groups = groupTasks([task(1, today), task(2, '2030-03-11'), task(3, '2030-03-20')], today);
    expect([ids(groups.today), ids(groups.tomorrow), ids(groups.later)]).toEqual([[1], [2], [3]]);
  });

  it('carries unfinished tasks over to today', () => {
    const [carried] = groupTasks([task(1, '2030-03-08')], today).today;
    expect(carried.carriedOver).toBe(true);
  });

  it('keeps tasks finished today and hides those finished earlier', () => {
    const groups = groupTasks([task(1, '2030-03-09', today), task(2, '2030-03-09', '2030-03-09')], today);
    expect(ids(groups.today)).toEqual([1]);
  });

  it('turns what was written for tomorrow into today the next morning', () => {
    expect(ids(groupTasks([task(1, '2030-03-11')], '2030-03-11').today)).toEqual([1]);
  });
});
