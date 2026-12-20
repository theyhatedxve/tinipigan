import { Check, Folder as FolderIcon, X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import type { Folder } from '../data/workspace';

const folderColors = [
  '#f2693a', '#387ded', '#1ac968', '#7829d9', '#f273b3', '#f39b10', '#0f7661', '#ac171f',
  '#222126', '#783e34', '#185e52', '#33489c', '#c44c16', '#cc2582', '#747080', '#9b621d',
  '#546e26', '#7d4a97', '#375970', '#9b3039', '#2c5b46', '#374048', '#5d4b44', '#546087',
];

type MoveFolderDialogProps = {
  noteTitle: string;
  folders: Folder[];
  currentFolderId?: string;
  busy: boolean;
  onSelect: (folderId: string | null) => void;
  onClose: () => void;
};

export function MoveFolderDialog({
  noteTitle,
  folders,
  currentFolderId,
  busy,
  onSelect,
  onClose,
}: MoveFolderDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingId = useId();

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="notes-move-dialog"
      aria-labelledby={headingId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <div className="notes-move-head">
        <div className="notes-move-title-group">
          <span className="notes-folder-badge is-neutral" aria-hidden="true">
            <FolderIcon size={15} />
          </span>
          <div>
            <h2 id={headingId}>Move to folder</h2>
            <p className="muted">{noteTitle || 'Untitled note'}</p>
          </div>
        </div>
        <button
          type="button"
          className="notes-icon-btn"
          aria-label="Close dialog"
          disabled={busy}
          onClick={onClose}
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="notes-move-list">
        <button
          type="button"
          className={'notes-move-row' + (!currentFolderId ? ' is-active' : '')}
          aria-pressed={!currentFolderId}
          disabled={busy}
          onClick={() => onSelect(null)}
        >
          <span className="notes-folder-badge is-neutral" aria-hidden="true">
            <FolderIcon size={15} />
          </span>
          <span className="notes-move-name">No folder</span>
          {!currentFolderId && (
            <span className="notes-move-check" aria-hidden="true">
              <Check size={12} strokeWidth={2.75} />
            </span>
          )}
        </button>

        {folders.length > 0 && <hr className="notes-move-divider" />}

        {folders.map((folder) => {
          const isCurrent = currentFolderId === folder.id;
          const color = folderColors[folder.color ?? 3] ?? '#7829d9';

          return (
            <button
              key={folder.id}
              type="button"
              className={'notes-move-row' + (isCurrent ? ' is-active' : '')}
              aria-pressed={isCurrent}
              disabled={busy}
              onClick={() => onSelect(folder.id)}
            >
              <span
                className="notes-folder-badge"
                style={{ background: `color-mix(in srgb, ${color} 18%, transparent)`, color }}
                aria-hidden="true"
              >
                <FolderIcon size={15} />
              </span>
              <span className="notes-move-name">{folder.name}</span>
              {isCurrent && (
                <span className="notes-move-check" aria-hidden="true">
                  <Check size={12} strokeWidth={2.75} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </dialog>
  );
}
