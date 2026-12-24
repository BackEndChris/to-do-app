import { useCallback, useEffect, useRef } from 'react';
import { api } from '../api';
import { dueLabel, formatDate, localDate } from '../dates';
import { useData } from '../hooks';

export function Popup() {
  const today = localDate();
  const { data, error } = useData(useCallback(() => api.popup(today), [today]));
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (card.current) window.desktop?.resizePopup(card.current.offsetHeight);
  }, [data, error]);

  // Render nothing until loaded, so the desktop window only appears once it has content.
  if (!data && !error) return null;

  return (
    <div className="popup" ref={card}>
      <header>
        <strong>Today</strong>
        <small>{formatDate(today)}</small>
      </header>
      {error && <p className="error">{error}</p>}
      {data && (
        <>
          {data.tasks.length === 0 && <p className="empty">Nothing planned.</p>}
          <ul className="bullets">
            {data.tasks.map((t) => (
              <li key={t.id}>{t.title}</li>
            ))}
          </ul>
          {data.more > 0 && <p className="empty">+{data.more} more</p>}
          {data.reminders.map((r) => (
            <p key={r.id} className="popup-reminder">
              <span>{r.title}</span>
              <span className="tag active">{dueLabel(r.daysUntil!)}</span>
            </p>
          ))}
        </>
      )}
      <button className="primary wide" onClick={() => window.desktop?.noted()}>
        Noted
      </button>
    </div>
  );
}
