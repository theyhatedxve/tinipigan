import { Eye, EyeOff, Star, Wand2, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { generatePassword } from '../data/password';
import type { Folder, VaultEntry } from '../data/workspace';

export function VaultFormModal({
  draft,
  secret,
  folderId,
  folders,
  isFavorite,
  busy,
  canSave,
  onChange,
  onSecretChange,
  onFolderChange,
  onToggleFavorite,
  onSubmit,
  onClose,
}: {
  draft: VaultEntry;
  secret: string;
  folderId: string;
  folders: Folder[];
  isFavorite: boolean;
  busy: boolean;
  canSave: boolean;
  onChange: (next: VaultEntry) => void;
  onSecretChange: (value: string) => void;
  onFolderChange: (folderId: string) => void;
  onToggleFavorite: () => void;
  onSubmit: (event: FormEvent) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const [showSecret, setShowSecret] = useState(false);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="vault-dialog"
      aria-labelledby={headingId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <div className="vault-dialog-head">
        <h2 id={headingId}>{draft.id ? 'Edit credential' : 'New credential'}</h2>
        <button type="button" className="vault-icon-btn" aria-label="Close dialog" disabled={busy} onClick={onClose}>
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <form className="fields vault-form" onSubmit={onSubmit}>
        <label>
          <span className="vault-micro">Name</span>
          <input
            className="vault-field-input"
            maxLength={120}
            required
            placeholder="e.g. GitHub"
            value={draft.title}
            onChange={(event) => onChange({ ...draft, title: event.target.value })}
          />
        </label>

        <label>
          <span className="vault-micro">Username / Email</span>
          <input
            className="vault-field-input"
            maxLength={200}
            placeholder="you@example.com"
            value={draft.username}
            onChange={(event) => onChange({ ...draft, username: event.target.value })}
          />
        </label>

        <label>
          <span className="vault-micro">{draft.id ? 'Password (leave blank to keep current)' : 'Password'}</span>
          <div className="vault-secret-wrap">
            <input
              type={showSecret ? 'text' : 'password'}
              autoComplete="new-password"
              maxLength={2000}
              required={!draft.id}
              placeholder="password"
              value={secret}
              onChange={(event) => onSecretChange(event.target.value)}
            />
            <button type="button" className="vault-icon-btn" aria-label={showSecret ? 'Hide password' : 'Show password'}
              onClick={() => setShowSecret((value) => !value)}>
              {showSecret ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
            </button>
            <button type="button" className="vault-icon-btn" aria-label="Generate strong password"
              onClick={() => { onSecretChange(generatePassword(22, [true, true, true, true])); setShowSecret(true); }}>
              <Wand2 size={15} aria-hidden="true" />
            </button>
          </div>
        </label>

        <label>
          <span className="vault-micro">Website</span>
          <input
            className="vault-field-input"
            maxLength={500}
            placeholder="https://example.com"
            value={draft.website ?? ''}
            onChange={(event) => onChange({ ...draft, website: event.target.value })}
          />
        </label>

        <div className="vault-form-row">
          <label>
            <span className="vault-micro">Folder</span>
            <select className="vault-field-input" value={folderId} onChange={(event) => onFolderChange(event.target.value)}>
              <option value="">No folder</option>
              {folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
            </select>
          </label>
          {draft.id && (
            <button type="button" className="vault-fav-square"
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              aria-pressed={isFavorite} onClick={onToggleFavorite}>
              <Star size={16} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          )}
        </div>

        <label>
          <span className="vault-micro">Notes (optional)</span>
          <textarea className="vault-field-input" maxLength={2000} placeholder="Add recovery hints, setup notes, or context."
            value={draft.notes} onChange={(event) => onChange({ ...draft, notes: event.target.value })} />
        </label>

        <label>
          <span className="vault-micro">Tag</span>
          <input className="vault-field-input" maxLength={40} placeholder="dev"
            value={draft.tag ?? ''} onChange={(event) => onChange({ ...draft, tag: event.target.value.replace(/^#/, '') })} />
        </label>

        <div className="vault-dialog-foot">
          <button type="button" disabled={busy} onClick={onClose}>Cancel</button>
          <button type="submit" className="primary" disabled={busy || !canSave}>Save credential</button>
        </div>
      </form>
    </dialog>
  );
}
