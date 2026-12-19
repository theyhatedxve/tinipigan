import { RecordList } from '../components/RecordList';
import { useDraft, type EditorProps } from '../components/useDraft';
import { workspace, type Folder, type ItemType, type Workspace } from '../data/workspace';

const blank: Folder = { id: '', name: '' };

export function Folders({ data, selection, onDirty, busy, run, openItem }: EditorProps & {
  data: Workspace;
  openItem: (type: ItemType, id: string) => void;
}) {
  const { draft, dirty, select, setDraft, discard } = useDraft(blank, data.folders, selection, onDirty);
  const items = [
    ...data.notes.map(({ id, title }) => ({ id, title, type: 'note' as const })),
    ...data.tasks.map(({ id, title }) => ({ id, title, type: 'task' as const })),
  ];

  function save() {
    run(() => workspace.saveFolder(draft), (next) => select(next.folders[0]));
  }

  return (
    <div className="workspace">
      <RecordList title="Folders" records={data.folders} selected={draft.id} disabled={busy || dirty}
        onNew={() => select(blank)} onSelect={select} label={(folder) => folder.name} />
      <section className="editor">
        <form className="fields" onSubmit={(event) => { event.preventDefault(); save(); }}>
          <label>Folder name<input value={draft.name} required maxLength={120} disabled={busy}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
          <div className="actions">
            <button className="primary" disabled={busy || !dirty || !draft.name.trim()}>Save folder</button>
            {dirty && <button type="button" disabled={busy} onClick={discard}>Discard changes</button>}
          </div>
        </form>
        {draft.id && <>
          <h3>Notes and tasks</h3>
          {items.length === 0 && <p className="muted">Create a note or task to add it to a folder.</p>}
          {items.map((item) => {
            const assigned = data.memberships.find((member) => member.itemId === item.id && member.type === item.type);
            return (
              <div className="folder-item" key={item.id}>
                <button type="button" onClick={() => openItem(item.type, item.id)} disabled={busy || dirty}>
                  {item.title} <small>{item.type}</small>
                </button>
                <select aria-label={`Folder for ${item.title}`} value={assigned?.folderId ?? ''} disabled={busy || dirty}
                  onChange={(event) => {
                    const folderId = event.target.value || null;
                    run(() => workspace.moveItem(item.type, item.id, folderId));
                  }}>
                  <option value="">No folder</option>
                  {data.folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
                </select>
              </div>
            );
          })}
        </>}
      </section>
    </div>
  );
}
