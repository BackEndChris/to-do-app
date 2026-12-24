import { Settings, shouldShow } from './schedule';

const HOUR = 3_600_000;
const off: Settings = { afterSleep: false, afterStartup: false, intervalEnabled: false, intervalHours: 3, startWithWindows: false };

describe('shouldShow', () => {
  it('respects the sleep and startup switches', () => {
    expect(shouldShow('sleep', off, 0, 0)).toBe(false);
    expect(shouldShow('sleep', { ...off, afterSleep: true }, 0, 0)).toBe(true);
    expect(shouldShow('startup', { ...off, afterStartup: true }, 0, 0)).toBe(true);
  });

  it('waits the chosen number of hours between interval popups', () => {
    const on = { ...off, intervalEnabled: true };
    expect(shouldShow('interval', on, 0, 3 * HOUR - 1)).toBe(false);
    expect(shouldShow('interval', on, 0, 3 * HOUR)).toBe(true);
    expect(shouldShow('interval', off, 0, 9 * HOUR)).toBe(false);
  });
});
