import { formatNoteTimestamp, getNoteSnippet } from '@mobile-logic/notes/noteFormat';
import { MoreVertical, Pin, Plus, Search, Star } from 'lucide-react';
import { Empty } from './StudioUI';
import type { Folder, Note } from '../data/workspace';

export type NoteFilterValue = string;

type NoteListProps = {
  notes: Note[];
  folders: Folder[];
  folderNameById: Map<string, string>;
  noteFolderById: Map<string, string>;
  favorites: string[];
  query: string;
  filter: NoteFilterValue;
  activeId: string;
  busy: boolean;
  dirty: boolean;
  onQueryChange: (value: string) => void;
  onFilterChange: (value: NoteFilterValue) => void;
  onCreate: () => void;
  onSelect: (note: Note) => void;
  onOpenMenu: (note: Note) => void;
};

export function NoteList({
  notes,
  folders,
  folderNameById,
  noteFolderById,
  favorites,
  query,
  filter,
  activeId,
  busy,
  dirty,
  onQueryChange,
  onFilterChange,
  onCreate,
  onSelect,
  onOpenMenu,
}: NoteListProps) {
  return (
    <aside className="notes-pane">
      <header className="notes-pane-head">
        <h1>Notes</h1>
        <p className="muted">Write markdown notes and keep them organized by folder or favorite.</p>
      </header>

      <div className="notes-search-row">
        <label className="notes-search-field">
          <Search size={14} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search notes"
            aria-label="Search notes"
          />
        </label>
        <button
          type="button"
          className="primary notes-add-btn"
          aria-label="Create note"
          disabled={busy || dirty}
          onClick={onCreate}
        >
          <Plus size={16} aria-hidden="true" />
        </button>
      </div>

      <select
        className="notes-folder-select"
        aria-label="Filter notes by folder"
        value={filter}
        onChange={(event) => onFilterChange(event.target.value)}
      >
        <option value="all">All notes</option>
        <option value="favorites">Favorites</option>
        {folders.map((folder) => (
          <option key={folder.id} value={folder.id}>
            {folder.name}
          </option>
        ))}
      </select>

      <div className="notes-list" role="list">
        {notes.length === 0 && (
          <Empty>
            {query.trim() || filter !== 'all'
              ? 'No notes match this filter.'
              : 'Create a note to start writing.'}
          </Empty>
        )}
        {notes.map((note) => {
          const isSelected = note.id === activeId;
          const isFavorite = favorites.includes(note.id);
          const assignedFolderId = noteFolderById.get(note.id);
          const assignedFolder = assignedFolderId ? folderNameById.get(assignedFolderId) : undefined;

          return (
            <div
              key={note.id}
              role="listitem"
              className={'notes-list-item' + (isSelected ? ' is-selected' : '')}
            >
              <button
                type="button"
                className="notes-list-select"
                aria-pressed={isSelected}
                disabled={busy || (dirty && !isSelected)}
                onClick={() => onSelect(note)}
              >
                <span className="notes-list-title">{note.title || 'Untitled note'}</span>
                <span className="notes-list-snippet">{getNoteSnippet(note.body)}</span>
                <span className="notes-list-meta">
                  {note.updatedAt ? formatNoteTimestamp(note.updatedAt) + ' · ' : ''}
                  {assignedFolder ? assignedFolder : 'No folder'}
                </span>
              </button>

              <div className="notes-list-end">
                {note.isPinned && !isSelected && (
                  <Pin size={12} className="notes-pin-dot" aria-label="Pinned" />
                )}
                {isSelected ? (
                  <button
                    type="button"
                    className="notes-icon-btn"
                    aria-label={'Actions for ' + (note.title || 'note')}
                    disabled={busy}
                    onClick={() => onOpenMenu(note)}
                  >
                    <MoreVertical size={15} aria-hidden="true" />
                  </button>
                ) : (
                  isFavorite && (
                    <Star
                      size={13}
                      className="notes-fav-dot"
                      fill="currentColor"
                      aria-label="Favorite"
                    />
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
