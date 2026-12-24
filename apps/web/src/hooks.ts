import { useCallback, useEffect, useState } from 'react';
import { localDate } from './dates';

/** Today's date, updated if the window stays open past midnight or across sleep. */
export function useToday() {
  const [today, setToday] = useState(localDate);
  useEffect(() => {
    const refresh = () => setToday(localDate());
    const timer = setInterval(refresh, 30_000);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  return today;
}

/** Loads data, and reloads it after every change made through `run`. */
export function useData<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    try {
      setData(await load());
      setError('');
    } catch {
      setError('Could not reach the database. Is PostgreSQL running?');
    }
  }, [load]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const run = useCallback(
    async (change: () => Promise<unknown>) => {
      try {
        await change();
        await reload();
        return true;
      } catch {
        setError('That change was not saved.');
        return false;
      }
    },
    [reload],
  );

  return { data, error, run };
}
