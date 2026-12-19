import { useRef, useState } from 'react';
import Markdown from 'react-markdown';
import { Star } from 'lucide-react';
import { DesignIcon, Empty } from '../components/StudioUI';
import { useDraft, type EditorProps } from '../components/useDraft';
import { changeStudio } from '../data/studio';
import { workspace, type Workspace } from '../data/workspace';

const blank = { id: '', title: '', body: '' };
const tools = [
  ['H1', '# ', ''], ['B', '**', '**'], ['I', '*', '*'], ['List', '- ', ''], ['Code', '```\n', '\n```'], ['Link', '[', '](https://)'],
] as const;

export function Notes({ data, selection, busy, onDirty, run }: EditorProps & { data: Workspace }) {
  const [query, setQuery] = useState('');
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [editing, setEditing] = useState(selection === 'new');
  const [moving, setMoving] = useState(false);
  const body = useRef<HTMLTextAreaElement>(null);
  const { draft, dirty, select, setDraft, discard } = useDraft(blank, data.notes, selection || data.notes[0]?.id || '', onDirty);
  const favorites = data.studio.pins;
  const folderId = data.memberships.find((item) => item.type === 'note' && item.itemId === draft.id)?.folderId;
  const folder = data.folders.find((item) => item.id === folderId);
  const notes = data.notes.filter((note) => (!favoriteOnly || favorites.includes(note.id))
    && (note.title + ' ' + note.body).toLowerCase().includes(query.trim().toLowerCase()));

  function format(before: string, after: string) {
    if (!body.current) { setEditing(true); return; }
    const { selectionStart: start, selectionEnd: end } = body.current;
    setDraft({ ...draft, body: draft.body.slice(0, start) + before + draft.body.slice(start, end) + after + draft.body.slice(end) });
    window.requestAnimationFrame(() => {
      body.current?.focus();
      body.current?.setSelectionRange(start + before.length, end + before.length);
    });
  }

  return <section className="split-studio notes-studio">
    <aside className="record-pane">
      <div className="section-head"><h1>Notes · {data.notes.length}</h1>
        <button className="primary" disabled={busy || dirty} onClick={() => { select(blank); setEditing(true); }}>
          <DesignIcon name="light-plus" /> New
        </button></div>
      <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search notes & Markdown…" aria-label="Search notes" />
      <div className="filters"><button aria-pressed={!favoriteOnly} onClick={() => setFavoriteOnly(false)}>All</button>
        <button aria-pressed={favoriteOnly} onClick={() => setFavoriteOnly(true)}>Favorites</button></div>
      {notes.length === 0 && <Empty>{data.notes.length ? 'No matching notes.' : 'Create a note to start writing.'}</Empty>}
      {notes.map((note) => <button className="record-preview" key={note.id} aria-pressed={note.id === draft.id}
        disabled={busy || dirty} onClick={() => { select(note); setEditing(false); setMoving(false); }}>
        <strong>{note.title}</strong><small>{note.body.replace(/^[#*>`\s-]+/gm, '').replace(/\s+/g, ' ').slice(0, 115)}</small>
      </button>)}
    </aside>
    <div className="record-detail">
      {(draft.id || editing || dirty) ? <>
        <div className="detail-toolbar"><span className="muted">Notes {folder && ' / ' + folder.name} / {draft.title || 'New note'}</span>
          <div className="actions">
            {editing && <div className="segments">{tools.map(([label, before, after]) => <button key={label} type="button"
              aria-label={'Insert ' + label + ' Markdown'} onClick={() => format(before, after)}>{label}</button>)}</div>}
            {draft.id && <button aria-label="Favorite note" aria-pressed={favorites.includes(draft.id)} disabled={busy}
              onClick={() => run(() => changeStudio({ type: 'pin', value: draft.id }))}><Star size={14} fill={favorites.includes(draft.id) ? 'currentColor' : 'none'} /></button>}
            {draft.id && <button disabled={busy} onClick={() => setMoving(!moving)}>Move</button>}
            {!editing && <button disabled={busy} onClick={() => setEditing(true)}>Edit</button>}
          </div>
        </div>
        {moving && <label className="inline-label">Move note to folder
          <select value={folderId ?? ''} onChange={(event) => {
            const id = event.target.value;
            run(() => workspace.moveItem('note', draft.id, id || null), () => setMoving(false));
          }}><option value="">No folder</option>{data.folders.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
        </label>}
        {editing ? <form className="fields" onSubmit={(event) => {
          event.preventDefault();
          if (!dirty || !draft.title.trim()) return;
          run(() => workspace.saveNote(draft), (next) => { select(next.notes[0]); setEditing(false); });
        }}>
          <label>Note title<input maxLength={300} value={draft.title} required disabled={busy}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></label>
          <label>Markdown<textarea ref={body} className="note-body" maxLength={200000} value={draft.body} disabled={busy}
            onChange={(event) => setDraft({ ...draft, body: event.target.value })} /></label>
          <div className="actions">
            <button className="primary" disabled={busy || !dirty || !draft.title.trim()}>Save Note</button>
            <button type="button" onClick={() => { discard(); setEditing(false); }} disabled={busy}>{dirty ? 'Discard changes' : 'Done'}</button>
          </div>
        </form> : <article className="markdown"><h2>{draft.title}</h2>
          <p className="muted mono">Encrypted locally with SQLCipher</p>
          <Markdown skipHtml components={{
            img: ({ alt }) => <span>{alt}</span>,
            a: ({ children, href }) => <span>{children}{href && ' (' + href + ')'}</span>,
          }}>{draft.body}</Markdown>
        </article>}
      </> : <Empty>Select a note to read it here.</Empty>}
    </div>
  </section>;
}
