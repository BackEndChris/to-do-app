import { api, Settings } from '../api';
import { useData } from '../hooks';

export function SettingsView() {
  const { data, error, run } = useData(api.settings);
  if (!data) return error ? <p className="error">{error}</p> : null;

  const save = (changes: Partial<Settings>) =>
    run(async () => {
      await api.updateSettings(changes);
      window.desktop?.settingsChanged();
    });

  const toggle = (key: keyof Omit<Settings, 'intervalHours'>, label: string) => (
    <label className="row setting">
      {label}
      <input type="checkbox" role="switch" checked={data[key]} onChange={() => save({ [key]: !data[key] })} />
    </label>
  );

  return (
    <>
      {error && <p className="error">{error}</p>}
      <h2>Show the popup</h2>
      {toggle('afterSleep', 'After the PC wakes from sleep')}
      {toggle('afterStartup', 'After the PC starts')}
      {toggle('intervalEnabled', 'Every few hours')}
      <label className="row setting">
        Hours between popups
        <select value={data.intervalHours} disabled={!data.intervalEnabled} onChange={(e) => save({ intervalHours: Number(e.target.value) })}>
          {Array.from({ length: 24 }, (_, i) => i + 1).map((h) => (
            <option key={h}>{h}</option>
          ))}
        </select>
      </label>
      <h2>App</h2>
      {toggle('startWithWindows', 'Start with Windows')}
      <p className="empty">“After the PC starts” needs this switched on.</p>
    </>
  );
}
