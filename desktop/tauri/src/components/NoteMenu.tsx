import { useEffect, useRef } from 'react';
import { Copy, Eye, FolderInput, MoreVertical, Pencil, Pin, Star, Trash2 } from 'lucide-react';

type NoteMenuProps = {
  open: boolean;
  isFavorite: boolean;
  isPinned: boolean;
  isEditing: boolean;
  canOrganize: boolean;
  busy: boolean;
  onToggle: () => void;
  onClose: () => void;
  onMove: () => void;
  onTogglePin: () => void;
  onToggleFavorite: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onToggleEdit: () => void;
};

export function NoteMenu({
  open,
  isFavorite,
  isPinned,
  isEditing,
  canOrganize,
  busy,
  onToggle,
  onClose,
  onMove,
  onTogglePin,
  onToggleFavorite,
  onDuplicate,
  onDelete,
  onToggleEdit,
}: NoteMenuProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) onClose();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <div className="notes-menu-wrap" ref={wrapRef}>
      <button
        type="button"
        className="notes-icon-btn"
        aria-label="Note actions"
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={busy}
        onClick={onToggle}
      >
        <MoreVertical size={16} aria-hidden="true" />
      </button>

      {open && (
        <div className="notes-menu" role="menu">
          <button
            type="button"
            role="menuitem"
            disabled={busy}
            onClick={() => {
              onClose();
              onToggleEdit();
            }}
          >
            {isEditing ? <Eye size={15} aria-hidden="true" /> : <Pencil size={15} aria-hidden="true" />}
            <span>{isEditing ? 'Preview note' : 'Edit note'}</span>
          </button>

          {canOrganize && (
            <>
              <button
                type="button"
                role="menuitem"
                disabled={busy}
                onClick={() => {
                  onClose();
                  onMove();
                }}
              >
                <FolderInput size={15} aria-hidden="true" />
                <span>Move to folder</span>
              </button>

              <button
                type="button"
                role="menuitem"
                disabled={busy}
                onClick={() => {
                  onClose();
                  onToggleFavorite();
                }}
              >
                <Star
                  size={15}
                  aria-hidden="true"
                  fill={isFavorite ? 'currentColor' : 'none'}
                />
                <span>{isFavorite ? 'Remove from favorites' : 'Add to favorites'}</span>
              </button>

              <button
                type="button"
                role="menuitem"
                disabled={busy}
                onClick={() => {
                  onClose();
                  onTogglePin();
                }}
              >
                <Pin size={15} aria-hidden="true" />
                <span>{isPinned ? 'Unpin note' : 'Pin note'}</span>
              </button>

              <button
                type="button"
                role="menuitem"
                disabled={busy}
                onClick={() => {
                  onClose();
                  onDuplicate();
                }}
              >
                <Copy size={15} aria-hidden="true" />
                <span>Duplicate</span>
              </button>

              <button
                type="button"
                role="menuitem"
                className="danger"
                disabled={busy}
                onClick={() => {
                  onClose();
                  onDelete();
                }}
              >
                <Trash2 size={15} aria-hidden="true" />
                <span>Delete note</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
