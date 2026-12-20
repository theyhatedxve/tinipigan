import { formatNoteTimestamp, MAX_NOTE_TITLE_LENGTH } from '@mobile-logic/notes/noteFormat';
import { ChevronRight, Pin, Star } from 'lucide-react';
import { useState, type RefObject } from 'react';
import { NoteMenu } from './NoteMenu';
import { NoteToolbar } from './NoteToolbar';
import {
  EMPTY_ACTIVE_FORMAT,
  RichNoteEditor,
  type ActiveFormatState,
  type RichEditorAction,
  type RichNoteEditorHandle,
} from './RichNoteEditor';
import { markdownToEditorHtml } from './richHtml';
import type { Folder, Note } from '../data/workspace';

type NoteEditorPaneProps = {
  draft: Note;
  contentKey: string;
  currentFolder?: Folder;
  isFavorite: boolean;
  editing: boolean;
  menuOpen: boolean;
  busy: boolean;
  dirty: boolean;
  editorRef: RefObject<RichNoteEditorHandle | null>;
  onMenuToggle: () => void;
  onMenuClose: () => void;
  onMoveOpen: () => void;
  onTogglePin: () => void;
  onToggleFavorite: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onToggleEdit: () => void;
  onTitleChange: (title: string) => void;
  onBodyChange: (body: string) => void;
  onAction: (action: RichEditorAction) => void;
  onSave: () => void;
  onDiscard: () => void;
};

export function NoteEditorPane({
  draft,
  contentKey,
  currentFolder,
  isFavorite,
  editing,
  menuOpen,
  busy,
  dirty,
  editorRef,
  onMenuToggle,
  onMenuClose,
  onMoveOpen,
  onTogglePin,
  onToggleFavorite,
  onDuplicate,
  onDelete,
  onToggleEdit,
  onTitleChange,
  onBodyChange,
  onAction,
  onSave,
  onDiscard,
}: NoteEditorPaneProps) {
  const [formatState, setFormatState] = useState<ActiveFormatState>(EMPTY_ACTIVE_FORMAT);

  return (
    <>
      <div className="notes-breadcrumb-bar">
        <div className="notes-breadcrumb">
          <span>Notes</span>
          <ChevronRight size={14} aria-hidden="true" />
          <strong>{draft.title || 'New note'}</strong>
        </div>

        <NoteMenu
          open={menuOpen}
          isFavorite={isFavorite}
          isPinned={Boolean(draft.isPinned)}
          isEditing={editing}
          canOrganize={Boolean(draft.id)}
          busy={busy}
          onToggle={onMenuToggle}
          onClose={onMenuClose}
          onMove={onMoveOpen}
          onTogglePin={onTogglePin}
          onToggleFavorite={onToggleFavorite}
          onDuplicate={onDuplicate}
          onDelete={onDelete}
          onToggleEdit={onToggleEdit}
        />
      </div>

      {editing ? (
        <input
          className="notes-title-input"
          aria-label="Note title"
          placeholder="Untitled note"
          maxLength={MAX_NOTE_TITLE_LENGTH}
          value={draft.title}
          disabled={busy}
          onChange={(event) => onTitleChange(event.target.value)}
        />
      ) : (
        <h1 className="notes-title-heading">{draft.title || 'Untitled note'}</h1>
      )}

      <dl className="notes-meta-grid">
        <dt>Created</dt>
        <dd><time>{draft.id ? formatNoteTimestamp(draft.createdAt) : 'Not saved yet'}</time></dd>
        <dt>Last modified</dt>
        <dd><time>{draft.id ? formatNoteTimestamp(draft.updatedAt) : 'Draft'}</time></dd>
        <dt>Labels</dt>
        <dd>
          {draft.id ? (
            <button type="button" className="notes-pill" disabled={busy} onClick={onMoveOpen}>
              {currentFolder ? currentFolder.name : 'No folder'}
            </button>
          ) : (
            <span className="muted">Save note to organize</span>
          )}
          {draft.isPinned && (
            <span className="notes-pill">
              <Pin size={11} aria-hidden="true" />
              Pinned
            </span>
          )}
          {isFavorite && (
            <span className="notes-pill is-favorite">
              <Star size={11} fill="currentColor" aria-hidden="true" />
              Favorite
            </span>
          )}
        </dd>
      </dl>

      <NoteToolbar disabled={busy} active={editing ? formatState : EMPTY_ACTIVE_FORMAT} onAction={onAction} />

      {editing ? (
        <form
          className="notes-editor-form"
          onSubmit={(event) => {
            event.preventDefault();
            onSave();
          }}
        >
          <RichNoteEditor
            ref={editorRef}
            contentKey={contentKey}
            initialMarkdown={draft.body}
            disabled={busy}
            onChange={onBodyChange}
            onFormatStateChange={setFormatState}
          />
          <div className="notes-editor-actions">
            <button type="submit" className="primary" disabled={busy || !dirty || !draft.title.trim()}>
              Save note
            </button>
            <button type="button" disabled={busy} onClick={onDiscard}>
              {dirty ? 'Discard changes' : 'Done'}
            </button>
          </div>
        </form>
      ) : (
        <article
          className="notes-reader-body"
          onDoubleClick={onToggleEdit}
          dangerouslySetInnerHTML={{
            __html: draft.body
              ? markdownToEditorHtml(draft.body)
              : '<p class="muted"><em>Double-click or choose Edit note from the menu to start writing.</em></p>',
          }}
        />
      )}
    </>
  );
}
