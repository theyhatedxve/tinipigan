import { useEffect, useState } from 'react';
import { Eye, Copy } from 'lucide-react';
import { RecordList } from '../components/RecordList';
import { useDraft, type EditorProps } from '../components/useDraft';
import { errorMessage, workspace, type VaultEntry } from '../data/workspace';

type Draft = VaultEntry & { secret: string };
const blank: Draft = { id: '', title: '', username: '', notes: '', secret: '' };
const toDraft = (entry: VaultEntry): Draft => ({ ...entry, secret: '' });

export function Vault({ records, selection, onDirty, busy, run }: EditorProps & { records: VaultEntry[] }) {
  const { draft, dirty, select, setDraft, discard } = useDraft(blank, records.map(toDraft), selection, onDirty);
  const [action, setAction] = useState<'reveal' | 'copy'>();
  const [password, setPassword] = useState('');
  const [revealed, setRevealed] = useState('');
  const [message, setMessage] = useState('');
  const [verifying, setVerifying] = useState(false);
  const disabled = busy || verifying;

  function clearSecret() {
    setAction(undefined);
    setPassword('');
    setRevealed('');
    setMessage('');
  }

  useEffect(() => {
    if (!revealed) return;
    const timer = window.setTimeout(() => setRevealed(''), 30000);
    const hide = () => setRevealed('');
    window.addEventListener('blur', hide);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('blur', hide);
    };
  }, [revealed]);

  function choose(entry: Draft) {
    clearSecret();
    select(entry);
  }

  async function verify() {
    if (!action || !draft.id || !password || verifying) return;
    setVerifying(true);
    setMessage('');
    setRevealed('');
    try {
      if (action === 'reveal') {
        const secret = await workspace.reveal(draft.id, password);
        if (document.hasFocus()) setRevealed(secret);
      } else {
        await workspace.copy(draft.id, password);
        setMessage('Secret copied. Tinipigan will clear it in 30 seconds.');
      }
      setAction(undefined);
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setPassword('');
      setVerifying(false);
    }
  }

  return (
    <div className="workspace">
      <RecordList title="Vault" records={records.map(toDraft)} selected={draft.id} disabled={disabled || dirty}
        onNew={() => choose(blank)} onSelect={choose} label={(entry) => <>{entry.title}<small>{entry.username}</small></>} />
      <section className="editor">
        <form className="fields" onSubmit={(event) => {
          event.preventDefault();
          const { secret, ...entry } = draft;
          clearSecret();
          run(() => workspace.saveVault(entry, secret || null), (next) => select(toDraft(next.vault[0])));
        }}>
          <label>Title<input value={draft.title} required maxLength={120} disabled={disabled}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></label>
          <label>Username or email<input value={draft.username} maxLength={200} disabled={disabled}
            onChange={(event) => setDraft({ ...draft, username: event.target.value })} /></label>
          <label>{draft.id ? 'New secret (leave blank to keep saved secret)' : 'Secret'}
            <input type="password" autoComplete="new-password" value={draft.secret} maxLength={2000}
              required={!draft.id} disabled={disabled} onChange={(event) => setDraft({ ...draft, secret: event.target.value })} />
          </label>
          <label>Notes<textarea value={draft.notes} maxLength={2000} disabled={disabled}
            onChange={(event) => setDraft({ ...draft, notes: event.target.value })} /></label>
          <div className="actions">
            <button className="primary" disabled={disabled || !dirty || !draft.title.trim() || (!draft.id && !draft.secret.trim()) ||
              (draft.secret !== '' && !draft.secret.trim())}>Save entry</button>
            {dirty && <button type="button" disabled={disabled} onClick={discard}>Discard changes</button>}
          </div>
        </form>
        {draft.id && <section className="secret-card">
          <h3>Saved secret</h3>
          <div className="actions">
            <button disabled={disabled || dirty} onClick={() => { clearSecret(); if (!revealed) setAction('reveal'); }}>
              <Eye size={16} aria-hidden /> {revealed ? 'Hide secret' : 'Reveal secret'}
            </button>
            <button disabled={disabled || dirty} onClick={() => { clearSecret(); setAction('copy'); }}>
              <Copy size={16} aria-hidden /> Copy secret
            </button>
          </div>
          {action && <form className="fields" onSubmit={(event) => { event.preventDefault(); void verify(); }}>
            <label>Confirm master password to {action}
              <input type="password" autoComplete="current-password" value={password} maxLength={256}
                required disabled={disabled} onChange={(event) => setPassword(event.target.value)} />
            </label>
            <div className="actions">
              <button className="primary" disabled={disabled || !password}>Confirm</button>
              <button type="button" disabled={disabled} onClick={clearSecret}>Cancel</button>
            </div>
          </form>}
          {revealed && <output aria-label="Revealed secret">{revealed}</output>}
          {message && <p role="status">{message}</p>}
        </section>}
      </section>
    </div>
  );
}
