import { filterAndSortNotes } from '@mobile-logic/notes/noteFormat';
import { useMemo, useRef, useState } from 'react';
import { FileText, Plus } from 'lucide-react';
import { MoveFolderDialog } from '../components/MoveFolderDialog';
import { NoteEditorPane } from '../components/NoteEditorPane';
import { NoteList, type NoteFilterValue } from '../components/NoteList';
import type { RichEditorAction, RichNoteEditorHandle } from '../components/RichNoteEditor';
import { useDraft, type EditorProps } from '../components/useDraft';
import { changeStudio } from '../data/studio';
import { workspace, type Note, type Workspace } from '../data/workspace';
import '../notes.css';
import '../notes-dialogs.css';

const blank: Note = { id: '', title: '', body: '', isPinned: false };

export function Notes({ data, selection, busy, onDirty, run }: EditorProps & { data: Workspace }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<NoteFilterValue>('all');
  const [editing, setEditing] = useState(selection === 'new');
  const [menuOpen, setMenuOpen] = useState(false);
  const [moveOpen, setMoveOpen] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const editorRef = useRef<RichNoteEditorHandle>(null);

  const initialSelection = selection === 'new' ? '' : selection || data.notes[0]?.id || '';
  const { draft, dirty, select, setDraft, discard } = useDraft(blank, data.notes, initialSelection, onDirty);

  const favorites = data.studio.pins;
  const isFavorite = Boolean(draft.id && favorites.includes(draft.id));

  const folderNameById = useMemo(
    () => new Map(data.folders.map((item) => [item.id, item.name])),
    [data.folders],
  );

  const noteFolderById = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of data.memberships) {
      if (item.type === 'note') map.set(item.itemId, item.folderId);
    }
    return map;
  }, [data.memberships]);

  const currentFolderId = draft.id ? noteFolderById.get(draft.id) : undefined;
  const currentFolder = currentFolderId ? data.folders.find((item) => item.id === currentFolderId) : undefined;

  const filteredNotes = useMemo(
    () =>
      filterAndSortNotes(data.notes, {
        query,
        filter,
        isFavorite: (id) => favorites.includes(id),
        getFolderId: (id) => noteFolderById.get(id),
      }),
    [data.notes, favorites, filter, noteFolderById, query],
  );

  const hasOpenNote = Boolean(draft.id || editing || dirty);
  const contentKey = `${draft.id || 'new'}:${resetTick}`;

  function startNewNote() {
    select(blank);
    setEditing(true);
    setMenuOpen(false);
    setMoveOpen(false);
    setResetTick((tick) => tick + 1);
  }

  function openNote(note: Note) {
    select(note);
    setEditing(false);
    setMenuOpen(false);
    setMoveOpen(false);
    setResetTick((tick) => tick + 1);
  }

  function handleAction(action: RichEditorAction) {
    if (!editing) {
      setEditing(true);
      window.requestAnimationFrame(() => editorRef.current?.runAction(action));
      return;
    }
    editorRef.current?.runAction(action);
  }

  function saveDraft() {
    if (!dirty || !draft.title.trim()) return;
    run(() => workspace.saveNote(draft), (next) => {
      select(next.notes[0]);
      setEditing(false);
      setResetTick((tick) => tick + 1);
    });
  }

  function togglePinCurrent() {
    if (!draft.id) return;
    run(
      () => workspace.saveNote({ ...draft, isPinned: !draft.isPinned }),
      (next) => {
        const updated = next.notes.find((item) => item.id === draft.id);
        if (updated) select(updated);
      },
    );
  }

  function duplicateCurrent() {
    if (!draft.id) return;
    const copyTitle = (draft.title.trim() || 'Untitled note') + ' (Copy)';
    run(
      () => workspace.saveNote({ id: '', title: copyTitle, body: draft.body, isPinned: false }),
      (next) => {
        select(next.notes[0]);
        setEditing(false);
        setResetTick((tick) => tick + 1);
      },
    );
  }

  function deleteCurrent() {
    if (!draft.id) return;
    const label = draft.title.trim() || 'this note';
    if (!window.confirm(`Delete "${label}"? This cannot be undone.`)) return;
    run(
      () => workspace.deleteNote(draft.id),
      (next) => {
        select(next.notes[0] ?? blank);
        setEditing(false);
        setMenuOpen(false);
        setResetTick((tick) => tick + 1);
      },
    );
  }

  return (
    <section className="notes-workspace">
      <NoteList
        notes={filteredNotes}
        folders={data.folders}
        folderNameById={folderNameById}
        noteFolderById={noteFolderById}
        favorites={favorites}
        query={query}
        filter={filter}
        activeId={draft.id}
        busy={busy}
        dirty={dirty}
        onQueryChange={setQuery}
        onFilterChange={setFilter}
        onCreate={startNewNote}
        onSelect={openNote}
        onOpenMenu={(note) => { if (note.id !== draft.id) openNote(note); setMenuOpen(true); }}
      />

      <div className="notes-stage">
        <div className="notes-canvas">
          {!hasOpenNote ? (
            <div className="notes-empty-state">
              <FileText size={32} className="notes-empty-icon" aria-hidden="true" />
              <h2>No note selected</h2>
              <p className="muted">Choose a note from the list or create a new note.</p>
              <button type="button" className="primary" disabled={busy} onClick={startNewNote}>
                <Plus size={15} aria-hidden="true" />
                Create note
              </button>
            </div>
          ) : (
            <NoteEditorPane
              draft={draft}
              contentKey={contentKey}
              currentFolder={currentFolder}
              isFavorite={isFavorite}
              editing={editing}
              menuOpen={menuOpen}
              busy={busy}
              dirty={dirty}
              editorRef={editorRef}
              onMenuToggle={() => setMenuOpen((value) => !value)}
              onMenuClose={() => setMenuOpen(false)}
              onMoveOpen={() => setMoveOpen(true)}
              onTogglePin={togglePinCurrent}
              onToggleFavorite={() => run(() => changeStudio({ type: 'pin', value: draft.id }))}
              onDuplicate={duplicateCurrent}
              onDelete={deleteCurrent}
              onToggleEdit={() => { if (!editing || !dirty) setEditing((value) => !value); }}
              onTitleChange={(title) => setDraft({ ...draft, title })}
              onBodyChange={(body) => setDraft({ ...draft, body })}
              onAction={handleAction}
              onSave={saveDraft}
              onDiscard={() => { discard(); setEditing(false); setResetTick((tick) => tick + 1); }}
            />
          )}
        </div>
      </div>

      {moveOpen && draft.id && (
        <MoveFolderDialog
          noteTitle={draft.title}
          folders={data.folders}
          currentFolderId={currentFolderId}
          busy={busy}
          onSelect={(folderId) => run(() => workspace.moveItem('note', draft.id, folderId), () => setMoveOpen(false))}
          onClose={() => setMoveOpen(false)}
        />
      )}
    </section>
  );
}
