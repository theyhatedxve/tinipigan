import { useState } from 'react';
import { StudioDialog } from '../components/StudioUI';
import { errorMessage, workspace } from '../data/workspace';

export type SettingsAction = 'csv' | 'reset';

export function SettingsActions({ action, onClose, onReset }: {
  action: SettingsAction; onClose: () => void; onReset: () => void;
}) {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const reset = action === 'reset';

  async function submit() {
    if (busy || !password || (reset && confirmation !== 'RESET WORKSPACE')) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (reset) {
        await workspace.clearWorkspace(password, confirmation);
        onReset();
      } else {
        const count = await workspace.exportVaultCsv(password);
        if (count !== null) setMessage('Exported ' + count + ' Vault records.');
      }
    } catch (failure) { setError(errorMessage(failure)); }
    finally { setPassword(''); setConfirmation(''); setBusy(false); }
  }

  return <StudioDialog title={reset ? 'Reset Local Workspace' : 'Export Vault CSV'} busy={busy} onClose={onClose}>
    <form className="fields" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
      <p className={reset ? 'error' : 'warning notice'}>{reset
        ? 'Removes all records from this local workspace. Existing backup files remain.'
        : 'The CSV contains unencrypted passwords. Keep it private. Formula-like cells receive a leading apostrophe.'}</p>
      {reset && <label>Type RESET WORKSPACE to confirm
        <input value={confirmation} disabled={busy} required onChange={(event) => setConfirmation(event.target.value)} />
      </label>}
      <label>Master Password<input type="password" autoComplete="current-password" required maxLength={256} value={password}
        disabled={busy} onChange={(event) => setPassword(event.target.value)} /></label>
      {message && <p role="status">{message}</p>}{error && <p role="alert" className="error">{error}</p>}
      <div className="actions">
        <button className={reset ? 'danger' : 'primary'} disabled={busy || !password || (reset && confirmation !== 'RESET WORKSPACE')}>
          {reset ? 'Reset Workspace' : 'Save Unencrypted CSV'}</button>
        <button type="button" onClick={onClose} disabled={busy}>Close</button>
      </div>
    </form>
  </StudioDialog>;
}
