import { FormEvent, useCallback, useState } from 'react';
import { api, Task } from '../api';
import { formatDate, localDate } from '../dates';
import { useData, useToday } from '../hooks';

type Run = (change: () => Promise<unknown>) => Promise<boolean>;

export function Tasks() {
  const today = useToday();
  const tomorrow = localDate(1);
  const { data, error, run } = useData(useCallback(() => api.tasks(today), [today]));
  const [title, setTitle] = useState('');
  const [when, setWhen] = useState<'today' | 'tomorrow' | 'date'>(() => (new Date().getHours() >= 17 ? 'tomorrow' : 'today'));
  const [date, setDate] = useState(() => localDate(2));

  async function add(event: FormEvent) {
    event.preventDefault();
    const dueDate = when === 'today' ? today : when === 'tomorrow' ? tomorrow : date;
    if (!title.trim() || !dueDate) return;
    if (await run(() => api.addTask(title, dueDate))) setTitle('');
  }

  const sections = [
    { name: 'Today', sub: formatDate(today), tasks: data?.today, empty: 'Nothing left for today.' },
    { name: 'Tomorrow', sub: formatDate(tomorrow), tasks: data?.tomorrow, empty: 'Plan tomorrow before you go.' },
    { name: 'Later', sub: '', tasks: data?.later, empty: '' },
  ];

  return (
    <>
      <form className="add" onSubmit={add}>
        <input autoFocus aria-label="New task" placeholder="What needs doing?" maxLength={300} value={title} onChange={(e) => setTitle(e.target.value)} />
        <select aria-label="When" value={when} onChange={(e) => setWhen(e.target.value as typeof when)}>
          <option value="today">Today</option>
          <option value="tomorrow">Tomorrow</option>
          <option value="date">On date…</option>
        </select>
        {when === 'date' && <input type="date" aria-label="Date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />}
        <button className="primary">Add</button>
      </form>
      {error && <p className="error">{error}</p>}
      {sections.map(
        (section) =>
          section.tasks &&
          (section.tasks.length > 0 || section.empty) && (
            <section key={section.name}>
              <h2>
                {section.name} <small>{section.sub}</small>
              </h2>
              {section.tasks.length === 0 && <p className="empty">{section.empty}</p>}
              <ul>
                {section.tasks.map((task) => (
                  <TaskRow key={task.id} task={task} today={today} showDate={section.name === 'Later'} run={run} />
                ))}
              </ul>
            </section>
          ),
      )}
    </>
  );
}

function TaskRow({ task, today, showDate, run }: { task: Task; today: string; showDate: boolean; run: Run }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(task);

  async function save(event: FormEvent) {
    event.preventDefault();
    const { title, note, dueDate } = draft;
    if (!title.trim() || !dueDate) return;
    if (await run(() => api.updateTask(task.id, today, { title, note, dueDate }))) setOpen(false);
  }

  return (
    <li className={task.done ? 'row done' : 'row'}>
      <div className="line">
        <input type="checkbox" aria-label={`Done: ${task.title}`} checked={task.done} onChange={() => run(() => api.updateTask(task.id, today, { done: !task.done }))} />
        <button
          className="title"
          aria-expanded={open}
          onClick={() => {
            setDraft(task);
            setOpen(!open);
          }}
        >
          {task.title}
          {task.note && <span className="hint">{task.note}</span>}
        </button>
        {task.carriedOver && <span className="tag">carried over</span>}
        {showDate && <span className="tag">{formatDate(task.dueDate)}</span>}
        <button className="ghost" aria-label={`Delete ${task.title}`} onClick={() => run(() => api.deleteTask(task.id))}>
          ✕
        </button>
      </div>
      {open && (
        <form className="editor" onSubmit={save}>
          <input aria-label="Title" maxLength={300} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          <textarea aria-label="Note" placeholder="Note (optional)" rows={3} maxLength={5000} value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} />
          <div className="line">
            <input type="date" aria-label="Due date" value={draft.dueDate} onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })} />
            <button className="primary">Save</button>
          </div>
        </form>
      )}
    </li>
  );
}
