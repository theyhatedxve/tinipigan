import { RecordList } from '../components/RecordList';
import { useDraft, type EditorProps } from '../components/useDraft';
import { workspace, type Note } from '../data/workspace';

const blankNote: Note = { id: '', title: '', body: '' };

export function Notes({ records, selection, onDirty, busy, run }: EditorProps & { records: Note[] }) {
  const { draft, dirty, select, setDraft, discard } = useDraft(blankNote, records, selection, onDirty);
  function save() {
    run(() => workspace.saveNote(draft), (next) => select(next.notes[0]));
  }

  return (
    <div className="workspace">
      <RecordList title="Notes" records={records} selected={draft.id} disabled={busy || dirty}
        onNew={() => select(blankNote)} onSelect={select} label={(note) => note.title} />
      <form className="editor" onSubmit={(event) => { event.preventDefault(); save(); }}>
        <label>Note title<input required maxLength={300} value={draft.title} disabled={busy}
          onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></label>
        <label>Note<textarea className="note-body" maxLength={200000} value={draft.body} disabled={busy}
          onChange={(event) => setDraft({ ...draft, body: event.target.value })} /></label>
        <div className="actions">
          <button className="primary" disabled={busy || !dirty || !draft.title.trim()}>Save note</button>
          {dirty && <button type="button" disabled={busy} onClick={discard}>Discard changes</button>}
        </div>
      </form>
    </div>
  );
}
