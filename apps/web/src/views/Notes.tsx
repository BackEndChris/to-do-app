import { useEffect, useRef, useState } from 'react';
import { api, Note } from '../api';
import { useData } from '../hooks';

export function Notes() {
  const { data, error, run } = useData(api.notes);
  const [selected, setSelected] = useState<number>();
  // What has been typed wins over the loaded list, which may not include the latest save yet.
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const notes = data?.map((n) => ({ ...n, ...drafts[n.id] }));
  const note = notes?.find((n) => n.id === selected) ?? notes?.[0];

  return (
    <>
      <div className="note-bar">
        <button
          className="primary"
          onClick={() => run(async () => setSelected((await api.addNote()).id))}
        >
          New note
        </button>
        {notes?.map((n) => (
          <button key={n.id} className={n.id === note?.id ? 'chip on' : 'chip'} onClick={() => run(async () => setSelected(n.id))}>
            {n.title || 'Untitled'}
          </button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      {data?.length === 0 && <p className="empty">Nothing written yet.</p>}
      {note && (
        <Editor
          key={note.id}
          note={note}
          onChange={(draft) => setDrafts((all) => ({ ...all, [note.id]: draft }))}
          onDelete={() => run(() => api.deleteNote(note.id))}
        />
      )}
    </>
  );
}

type Draft = Pick<Note, 'title' | 'body'>;

/** Saves shortly after typing stops, and immediately when the note is left. */
function Editor({ note, onChange, onDelete }: { note: Note; onChange: (draft: Draft) => void; onDelete: () => void }) {
  const draft = { title: note.title, body: note.body };
  const [failed, setFailed] = useState(false);
  const pending = useRef<Draft | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const flush = useRef(async () => {
    clearTimeout(timer.current);
    const changes = pending.current;
    if (!changes) return;
    pending.current = null;
    try {
      await api.updateNote(note.id, changes);
      setFailed(false);
    } catch {
      pending.current ??= changes;
      setFailed(true);
    }
  }).current;

  useEffect(() => {
    window.addEventListener('blur', flush);
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('blur', flush);
      window.removeEventListener('pagehide', flush);
      void flush();
    };
  }, [flush]);

  function change(next: Draft) {
    onChange(next);
    pending.current = next;
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, 500);
  }

  return (
    <div className="editor">
      <input aria-label="Note title" placeholder="Title" maxLength={300} value={draft.title} onChange={(e) => change({ ...draft, title: e.target.value })} />
      <textarea aria-label="Note text" placeholder="Write anything…" rows={14} maxLength={100_000} value={draft.body} onChange={(e) => change({ ...draft, body: e.target.value })} />
      <div className="line">
        {failed && <span className="error">Not saved.</span>}
        <button
          className="ghost push"
          onClick={() => {
            pending.current = null;
            clearTimeout(timer.current);
            onDelete();
          }}
        >
          Delete note
        </button>
      </div>
    </div>
  );
}
