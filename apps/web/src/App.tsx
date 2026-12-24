import { useState } from 'react';
import { Notes } from './views/Notes';
import { Reminders } from './views/Reminders';
import { SettingsView } from './views/SettingsView';
import { Tasks } from './views/Tasks';

const VIEWS = { Tasks, Reminders, Notes, Settings: SettingsView };

export function App() {
  const [current, setCurrent] = useState<keyof typeof VIEWS>('Tasks');
  const View = VIEWS[current];
  return (
    <main>
      <nav>
        {(Object.keys(VIEWS) as (keyof typeof VIEWS)[]).map((name) => (
          <button key={name} className={name === current ? 'tab on' : 'tab'} aria-current={name === current} onClick={() => setCurrent(name)}>
            {name}
          </button>
        ))}
      </nav>
      <View />
    </main>
  );
}
