import { Copy, Eye, EyeOff, X } from 'lucide-react';
import { useEffect, useId, useRef, type FormEvent } from 'react';
import type { Folder, VaultEntry } from '../data/workspace';

export const avatarTones = ['#1e1f24', '#b31625', '#006cb6', '#0b725c', '#642dbd'];

export function VaultDetailModal({
  entry,
  toneIndex,
  folder,
  revealed,
  verifyAction,
  verifyPassword,
  verifying,
  message,
  onVerifyPasswordChange,
  onRequestAction,
  onCancelVerify,
  onConfirmVerify,
  onHideSecret,
  onEdit,
  onClose,
}: {
  entry: VaultEntry;
  toneIndex: number;
  folder?: Folder;
  revealed: string;
  verifyAction?: 'reveal' | 'copy';
  verifyPassword: string;
  verifying: boolean;
  message: string;
  onVerifyPasswordChange: (value: string) => void;
  onRequestAction: (action: 'reveal' | 'copy') => void;
  onCancelVerify: () => void;
  onConfirmVerify: (event: FormEvent) => void;
  onHideSecret: () => void;
  onEdit: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingId = useId();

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
        if (!verifying) onClose();
      }}
    >
      <div className="vault-dialog-head">
        <h2 id={headingId}>{entry.title}</h2>
        <button type="button" className="vault-icon-btn" aria-label="Close dialog" onClick={onClose}>
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="vault-detail-id">
        <span className="vault-avatar" style={{ background: avatarTones[toneIndex % avatarTones.length] }}>
          {entry.title.slice(0, 2).toUpperCase()}
        </span>
        <small>{entry.username || 'No username saved'}</small>
      </div>

      <div className="vault-detail-grid">
        <div>
          <span className="vault-micro">Username / Email</span>
          <span className="vault-detail-val">{entry.username || '—'}</span>
        </div>
        <div>
          <span className="vault-micro">Website</span>
          <span className="vault-detail-val">{entry.website || '—'}</span>
        </div>
        <div>
          <span className="vault-micro">Password</span>
          <span className="vault-detail-val mono">{revealed || '••••••••••'}</span>
        </div>
        <div>
          <span className="vault-micro">Tags</span>
          <span className="vault-detail-val">{entry.tag ? `#${entry.tag}` : folder ? folder.name : '—'}</span>
        </div>
      </div>

      <span className="vault-micro">Notes</span>
      <div className="vault-notes-box">{entry.notes || 'No notes saved.'}</div>

      {verifyAction && (
        <form className="vault-verify-box" onSubmit={onConfirmVerify}>
          <label>
            Confirm master password to {verifyAction}
            <input
              type="password"
              autoComplete="current-password"
              maxLength={256}
              required
              disabled={verifying}
              value={verifyPassword}
              onChange={(event) => onVerifyPasswordChange(event.target.value)}
            />
          </label>
          <div className="actions">
            <button type="submit" className="primary" disabled={verifying}>Confirm {verifyAction}</button>
            <button type="button" disabled={verifying} onClick={onCancelVerify}>Cancel</button>
          </div>
        </form>
      )}

      {message && <p className="vault-status" role="status">{message}</p>}

      <div className="vault-dialog-foot">
        <button type="button" onClick={onClose}>Close</button>
        <button type="button" disabled={verifying} onClick={() => (revealed ? onHideSecret() : onRequestAction('reveal'))}>
          {revealed ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
          {revealed ? 'Hide' : 'Reveal'}
        </button>
        <button type="button" disabled={verifying} onClick={() => onRequestAction('copy')}>
          <Copy size={14} aria-hidden="true" />
          Copy password
        </button>
        <button type="button" className="primary" onClick={onEdit}>Edit</button>
      </div>
    </dialog>
  );
}
