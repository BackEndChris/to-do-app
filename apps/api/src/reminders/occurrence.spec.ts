import { nextOccurrence, toReminderView } from './occurrence';

describe('nextOccurrence', () => {
  it.each([
    ['none', '2030-05-01', '2030-04-01', '2030-05-01'],
    ['none', '2030-05-01', '2030-05-02', null],
    ['yearly', '1990-06-15', '2030-06-15', '2030-06-15'],
    ['yearly', '1990-06-15', '2030-06-16', '2031-06-15'],
    ['yearly', '2000-02-29', '2030-01-01', '2030-02-28'],
    ['yearly', '2000-02-29', '2032-01-01', '2032-02-29'],
    ['monthly', '2030-01-31', '2030-04-01', '2030-04-30'],
    ['monthly', '2030-01-05', '2030-12-06', '2031-01-05'],
  ] as const)('%s %s seen from %s is %s', (repeat, date, today, expected) => {
    expect(nextOccurrence({ date, repeat }, today)).toBe(expected);
  });
});

describe('toReminderView', () => {
  const birthday = { id: 1, title: 'Sample birthday', date: '2000-03-10', repeat: 'yearly' as const, leadDays: 2 };

  it('becomes active within the heads-up window', () => {
    expect(toReminderView(birthday, '2030-03-07').active).toBe(false);
    expect(toReminderView(birthday, '2030-03-08')).toMatchObject({ active: true, daysUntil: 2 });
  });
});
