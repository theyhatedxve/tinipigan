import { useEffect, useRef, useState } from 'react';
import { errorMessage, workspace, type Workspace } from '../data/workspace';

export function BackupDialog({ canRestore, initialRestore, onRestored, onExported, onClose }: {
  canRestore: boolean;
  initialRestore: boolean;
  onRestored: (data: Workspace) => void;
  onExported: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [restore, setRestore] = useState(initialRestore);
  const [preview, setPreview] = useState<number | null>(null);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [master, setMaster] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  function selectMode(value: boolean) {
    if (preview !== null) void workspace.resolveBackupPreview(false).catch(() => {});
    setPreview(null);
    setRestore(value);
    setPassword('');
    setConfirmation('');
    setMaster('');
    setMessage('');
    setError('');
  }

  async function submit() {
    if (busy || password.length < 8 || (restore ? !canRestore : (password !== confirmation || !master))) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (restore) {
        setPreview(await workspace.previewBackup(password));
      } else {
        const count = await workspace.exportBackup(password, master);
        if (count !== null) {
          onExported();
          setMessage(`Exported ${count} records to an encrypted backup.`);
        }
      }
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPassword('');
      setConfirmation('');
      setMaster('');
      setBusy(false);
    }
  }

  function close() {
    if (preview !== null) void workspace.resolveBackupPreview(false).catch(() => {});
    onClose();
  }

  async function confirm() {
    setBusy(true);
    setError('');
    try {
      const restored = await workspace.resolveBackupPreview(true);
      if (restored) {
        onRestored(restored);
        setRestore(false);
        setMessage('Backup restored.');
      }
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPreview(null);
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="backup-heading" onCancel={(event) => {
      event.preventDefault();
      if (!busy) close();
    }}>
      <h2 id="backup-heading">Encrypted backup</h2>
      <div className="actions">
        <button aria-pressed={!restore} disabled={busy} onClick={() => selectMode(false)}>Export</button>
        <button aria-pressed={restore} disabled={busy || !canRestore} onClick={() => selectMode(true)}>Restore</button>
      </div>
      {!canRestore && <p className="muted">Restore requires an empty workspace.</p>}
      {preview !== null ? <div className="fields"><p role="status">Backup verified. Restore {preview} records into this workspace?</p>
        <div className="actions"><button className="primary" disabled={busy} onClick={() => void confirm()}>Restore Records</button>
          <button disabled={busy} onClick={close}>Cancel</button></div>
      </div> : <form className="fields" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
        {!restore && <label>Master password<input type="password" autoComplete="current-password" value={master}
          required maxLength={256} disabled={busy} onChange={(event) => setMaster(event.target.value)} /></label>}
        <label>Backup password<input type="password" autoComplete={restore ? 'off' : 'new-password'} value={password}
          required minLength={8} maxLength={256} disabled={busy} onChange={(event) => setPassword(event.target.value)} /></label>
        {!restore && <label>Confirm backup password<input type="password" autoComplete="new-password" value={confirmation}
          required maxLength={256} disabled={busy} onChange={(event) => setConfirmation(event.target.value)} /></label>}
        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}
        <div className="actions">
          <button className="primary" disabled={busy || (!restore && password !== confirmation)}>
            {restore ? 'Preview backup' : 'Save backup'}
          </button>
          <button type="button" disabled={busy} onClick={close}>Close</button>
        </div>
      </form>}
    </dialog>
  );
}
