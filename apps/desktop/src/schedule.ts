export interface Settings {
  afterSleep: boolean;
  afterStartup: boolean;
  intervalEnabled: boolean;
  intervalHours: number;
  startWithWindows: boolean;
}

export type Trigger = 'sleep' | 'startup' | 'interval';

/** `lastShown` and `now` are milliseconds since the epoch. */
export function shouldShow(trigger: Trigger, settings: Settings, lastShown: number, now: number): boolean {
  if (trigger === 'sleep') return settings.afterSleep;
  if (trigger === 'startup') return settings.afterStartup;
  return settings.intervalEnabled && now - lastShown >= settings.intervalHours * 3_600_000;
}
