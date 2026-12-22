import { Eye, FolderInput, MoreVertical, Pencil, Star } from 'lucide-react';
import { useEffect, useRef } from 'react';

type VaultCardMenuProps = {
  open: boolean;
  isFavorite: boolean;
  busy: boolean;
  onToggle: () => void;
  onClose: () => void;
  onView: () => void;
  onEdit: () => void;
  onMove: () => void;
  onToggleFavorite: () => void;
};

export function VaultCardMenu({
  open,
  isFavorite,
  busy,
  onToggle,
  onClose,
  onView,
  onEdit,
  onMove,
  onToggleFavorite,
}: VaultCardMenuProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDown(event: MouseEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) onClose();
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <div className="vault-menu-wrap" ref={wrapRef}>
      <button
        type="button"
        className="vault-icon-btn"
        aria-label="Credential actions"
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={busy}
        onClick={onToggle}
      >
        <MoreVertical size={15} aria-hidden="true" />
      </button>

      {open && (
        <div className="vault-menu" role="menu">
          <button type="button" role="menuitem" onClick={() => { onClose(); onView(); }}>
            <Eye size={14} aria-hidden="true" />
            <span>View details</span>
          </button>
          <button type="button" role="menuitem" onClick={() => { onClose(); onEdit(); }}>
            <Pencil size={14} aria-hidden="true" />
            <span>Edit credential</span>
          </button>
          <button type="button" role="menuitem" onClick={() => { onClose(); onMove(); }}>
            <FolderInput size={14} aria-hidden="true" />
            <span>Move to folder</span>
          </button>
          <button type="button" role="menuitem" onClick={() => { onClose(); onToggleFavorite(); }}>
            <Star size={14} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
            <span>{isFavorite ? 'Remove favorite' : 'Add to favorites'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
