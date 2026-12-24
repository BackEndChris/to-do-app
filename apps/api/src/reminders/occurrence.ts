import { clampedDate, daysBetween } from '../common/dates';
import type { Reminder } from './reminder.entity';

/** The first date on or after `today` on which the reminder falls, or null if it is over. */
export function nextOccurrence({ date, repeat }: Pick<Reminder, 'date' | 'repeat'>, today: string): string | null {
  if (repeat === 'none' || date >= today) return date >= today ? date : null;

  const [, month, day] = date.split('-').map(Number);
  const [year, currentMonth] = today.split('-').map(Number);

  if (repeat === 'yearly') {
    const thisYear = clampedDate(year, month, day);
    return thisYear >= today ? thisYear : clampedDate(year + 1, month, day);
  }
  const thisMonth = clampedDate(year, currentMonth, day);
  if (thisMonth >= today) return thisMonth;
  return clampedDate(year + (currentMonth === 12 ? 1 : 0), (currentMonth % 12) + 1, day);
}

export function toReminderView(reminder: Reminder, today: string) {
  const nextDate = nextOccurrence(reminder, today);
  const daysUntil = nextDate === null ? null : daysBetween(today, nextDate);
  return { ...reminder, nextDate, daysUntil, active: daysUntil !== null && daysUntil <= reminder.leadDays };
}

export type ReminderView = ReturnType<typeof toReminderView>;
