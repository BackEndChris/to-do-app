/** Calendar dates are plain "YYYY-MM-DD" strings; all arithmetic is done in UTC. */
const DAY = 86_400_000;

export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const toTime = (date: string) => Date.parse(`${date}T00:00:00Z`);
const toDate = (time: number) => new Date(time).toISOString().slice(0, 10);

export function localToday(now = new Date()): string {
  return toDate(now.getTime() - now.getTimezoneOffset() * 60_000);
}

export const addDays = (date: string, days: number) => toDate(toTime(date) + days * DAY);

export const daysBetween = (from: string, to: string) => Math.round((toTime(to) - toTime(from)) / DAY);

/** Builds a date, moving days that do not exist (31 April) to the end of the month. */
export function clampedDate(year: number, month: number, day: number): string {
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return toDate(Date.UTC(year, month - 1, Math.min(day, lastDay)));
}
