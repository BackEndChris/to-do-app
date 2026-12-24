import { FormEvent, useCallback, useState } from 'react';
import { api, Repeat } from '../api';
import { dueLabel, formatDate } from '../dates';
import { useData, useToday } from '../hooks';

const REPEAT_LABELS: Record<Repeat, string> = { none: 'Once', monthly: 'Monthly', yearly: 'Yearly' };

export function Reminders() {
  const today = useToday();
  const { data, error, run } = useData(useCallback(() => api.reminders(today), [today]));
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [repeat, setRepeat] = useState<Repeat>('yearly');
  const [leadDays, setLeadDays] = useState(1);

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!title.trim() || !date) return;
    if (await run(() => api.addReminder({ title, date, repeat, leadDays }))) {
      setTitle('');
      setDate('');
    }
  }

  return (
    <>
      <form className="add wrap" onSubmit={add}>
        <input aria-label="Reminder" placeholder="Birthday, bill, appointment…" maxLength={300} value={title} onChange={(e) => setTitle(e.target.value)} />
        <input type="date" aria-label="Date" value={date} onChange={(e) => setDate(e.target.value)} />
        <select aria-label="Repeat" value={repeat} onChange={(e) => setRepeat(e.target.value as Repeat)}>
          {Object.entries(REPEAT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <label className="inline">
          Heads-up
          <input type="number" min={0} max={30} value={leadDays} onChange={(e) => setLeadDays(Number(e.target.value))} />
          days before
        </label>
        <button className="primary">Add</button>
      </form>
      {error && <p className="error">{error}</p>}
      {data?.length === 0 && <p className="empty">No reminders yet.</p>}
      <ul>
        {data?.map((r) => (
          <li key={r.id} className={r.nextDate ? 'row' : 'row done'}>
            <div className="line">
              <span className="title">
                {r.title}
                <span className="hint">
                  {formatDate(r.nextDate ?? r.date)} · {REPEAT_LABELS[r.repeat]}
                </span>
              </span>
              <span className={r.active ? 'tag active' : 'tag'}>{r.daysUntil === null ? 'Past' : dueLabel(r.daysUntil)}</span>
              <button className="ghost" aria-label={`Delete ${r.title}`} onClick={() => run(() => api.deleteReminder(r.id))}>
                ✕
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
