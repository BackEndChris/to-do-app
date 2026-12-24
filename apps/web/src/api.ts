export interface Task {
  id: number;
  title: string;
  note: string;
  dueDate: string;
  done: boolean;
  carriedOver: boolean;
}
export interface TaskGroups {
  today: Task[];
  tomorrow: Task[];
  later: Task[];
}
export type Repeat = 'none' | 'monthly' | 'yearly';
export interface Reminder {
  id: number;
  title: string;
  date: string;
  repeat: Repeat;
  leadDays: number;
  nextDate: string | null;
  daysUntil: number | null;
  active: boolean;
}
export interface Note {
  id: number;
  title: string;
  body: string;
}
export interface Settings {
  afterSleep: boolean;
  afterStartup: boolean;
  intervalEnabled: boolean;
  intervalHours: number;
  startWithWindows: boolean;
}
export interface PopupSummary {
  tasks: Task[];
  more: number;
  reminders: Reminder[];
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return (response.status === 204 ? undefined : await response.json()) as T;
}

export const api = {
  tasks: (today: string) => call<TaskGroups>('GET', `/tasks?today=${today}`),
  addTask: (title: string, dueDate: string) => call('POST', '/tasks', { title, dueDate }),
  updateTask: (id: number, today: string, changes: Partial<Pick<Task, 'title' | 'note' | 'dueDate' | 'done'>>) =>
    call('PATCH', `/tasks/${id}?today=${today}`, changes),
  deleteTask: (id: number) => call('DELETE', `/tasks/${id}`),
  reminders: (today: string) => call<Reminder[]>('GET', `/reminders?today=${today}`),
  addReminder: (r: Pick<Reminder, 'title' | 'date' | 'repeat' | 'leadDays'>) => call('POST', '/reminders', r),
  deleteReminder: (id: number) => call('DELETE', `/reminders/${id}`),
  notes: () => call<Note[]>('GET', '/notes'),
  addNote: () => call<Note>('POST', '/notes', {}),
  updateNote: (id: number, changes: Partial<Note>) => call('PATCH', `/notes/${id}`, changes),
  deleteNote: (id: number) => call('DELETE', `/notes/${id}`),
  settings: () => call<Settings>('GET', '/settings'),
  updateSettings: (changes: Partial<Settings>) => call<Settings>('PATCH', '/settings', changes),
  popup: (today: string) => call<PopupSummary>('GET', `/popup?today=${today}`),
};
