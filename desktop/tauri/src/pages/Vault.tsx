import { useEffect, useState, type FormEvent } from 'react';
import { Star } from 'lucide-react';
import { DesignIcon, Empty, ThemeIcon } from '../components/StudioUI';
import { useDraft, type EditorProps } from '../components/useDraft';
import { generatePassword } from '../data/password';
import { changeStudio, copyText } from '../data/studio';
import { errorMessage, workspace, type VaultEntry, type Workspace } from '../data/workspace';

const blank: VaultEntry = { id: '', title: '', username: '', notes: '', tag: '', website: '' };

export function Vault({ data, selection, busy, onDirty, run, seed, clearSeed }: EditorProps & {
  data: Workspace; seed: string; clearSeed: () => void;
}) {
  const { draft, select, setDraft, dirty, discard } = useDraft(blank, data.vault, selection || data.vault[0]?.id || '', onDirty);
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState('');
  const [editing, setEditing] = useState(selection === 'new');
  const [secret, setSecret] = useState(seed);
  const [candidate, setCandidate] = useState('');
  const [revealed, setRevealed] = useState('');
  const [password, setPassword] = useState('');
  const [action, setAction] = useState<'reveal' | 'copy'>();
  const [verifying, setVerifying] = useState(false);
  const [message, setMessage] = useState('');
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    if (secret) onDirty(true);
    else onDirty(dirty);
  }, [dirty, onDirty, secret]);
  useEffect(() => {
    if (!revealed) return;
    const clear = () => setRevealed('');
    const timer = window.setTimeout(clear, 30000);
    window.addEventListener('blur', clear);
    return () => { window.clearTimeout(timer); window.removeEventListener('blur', clear); };
  }, [revealed]);

  const entries = data.vault.filter((item) => (!tag || item.tag === tag) &&
    [item.title, item.username, item.tag ?? ''].some((value) => value.toLowerCase().includes(query.trim().toLowerCase())));
  const tags = [...new Set(data.vault.map((item) => item.tag).filter((item): item is string => Boolean(item)))];
  const folderId = data.memberships.find((item) => item.type === 'vault' && item.itemId === draft.id)?.folderId;
  const folder = data.folders.find((item) => item.id === folderId);
  const pinned = data.studio.pins.includes(draft.id);

  function choose(item: VaultEntry) {
    select(item); setEditing(!item.id); setMoving(false);
    setRevealed(''); setCandidate(''); setSecret(''); setPassword(''); setAction(undefined); setMessage(''); clearSeed();
  }
  function save(event: FormEvent) {
    event.preventDefault();
    if (!draft.title.trim() || (!draft.id && !secret.trim()) || (secret && !secret.trim())) return;
    run(() => workspace.saveVault(draft, secret || null), (next) => choose(next.vault[0]));
  }
  async function confirm(event: FormEvent) {
    event.preventDefault();
    if (!action || !password || verifying) return;
    setMessage(''); setVerifying(true);
    try {
      if (action === 'copy') {
        await workspace.copy(draft.id, password);
        setMessage('Secret copied. Clipboard clears after 30 seconds.');
      } else {
        const value = await workspace.reveal(draft.id, password);
        if (document.hasFocus()) setRevealed(value);
      }
      setAction(undefined);
    } catch (failure) { setMessage(errorMessage(failure)); }
    finally { setPassword(''); setVerifying(false); }
  }

  function copy(value: string) {
    void copyText(value).then(() => setMessage('Copied to clipboard.'), (error) => setMessage(errorMessage(error)));
  }

  return <section className="split-studio vault-studio">
    <aside className="record-pane">
      <div className="section-head"><h1>Vault · {data.vault.length} Logins</h1>
        <button className="primary" disabled={busy || dirty || Boolean(secret) || verifying} onClick={() => choose(blank)}>
          <DesignIcon name="light-plus" /> New
        </button></div>
      <input type="search" aria-label="Filter Vault entries" placeholder="Filter by title, email, or #tag…" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="filters"><button aria-pressed={!tag} onClick={() => setTag('')}>All</button>{tags.map((name) =>
        <button key={name} aria-pressed={tag === name} onClick={() => setTag(name)}>#{name}</button>)}</div>
      {entries.length === 0 && <Empty>{data.vault.length ? 'No matching logins.' : 'Add a login to your encrypted Vault.'}</Empty>}
      {entries.map((entry, index) => <button className="record-preview vault-preview" key={entry.id} aria-pressed={entry.id === draft.id}
        disabled={busy || dirty || Boolean(secret) || verifying} onClick={() => choose(entry)}>
        <b className={'vault-monogram tone-' + (index % 5)}>{entry.title.slice(0, 2).toUpperCase()}</b>
        <span><strong>{entry.title}</strong><small>{entry.username}</small></span>{entry.tag && <small>#{entry.tag}</small>}
      </button>)}
    </aside>
    <div className="record-detail vault-detail">
      {!draft.id && !editing ? <Empty>Select a login to view it here.</Empty> : <>
        <div className="detail-toolbar"><div><h2>{draft.title || 'New Vault Credential'}</h2>
          <small>{folder ? 'Folder: ' + folder.name + ' · ' : ''}Auto-clears copied secrets in 30s</small></div>
          {draft.id && !editing && <div className="actions">
            <button aria-label="Favorite login" aria-pressed={pinned} onClick={() => run(() => changeStudio({ type: 'pin', value: draft.id }))}><Star size={14} fill={pinned ? 'currentColor' : 'none'} /></button>
            <button onClick={() => setMoving(!moving)}>Move</button>
            <button onClick={() => setEditing(true)}>Edit Record</button>
          </div>}
        </div>
        {moving && <label className="inline-label">Move Vault login to folder
          <select value={folderId ?? ''} onChange={(event) => { const id = event.target.value;
            run(() => workspace.moveItem('vault', draft.id, id || null), () => setMoving(false)); }}>
            <option value="">No folder</option>{data.folders.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select></label>}
        {editing ? <form className="fields" onSubmit={save}>
          <label>Title<input maxLength={120} required value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></label>
          <label>Username or email<input maxLength={200} value={draft.username} onChange={(event) => setDraft({ ...draft, username: event.target.value })} /></label>
          <label>{draft.id ? 'New secret (leave blank to keep saved secret)' : 'Secret'}
            <input type="password" autoComplete="new-password" maxLength={2000} required={!draft.id} value={secret} onChange={(event) => setSecret(event.target.value)} /></label>
          <label>Website URL<input maxLength={500} value={draft.website ?? ''} onChange={(event) => setDraft({ ...draft, website: event.target.value })} /></label>
          <label>Tag<input maxLength={40} value={draft.tag ?? ''} onChange={(event) => setDraft({ ...draft, tag: event.target.value.replace(/^#/, '') })} /></label>
          <label>Recovery notes<textarea maxLength={2000} value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} /></label>
          <div className="actions"><button className="primary" disabled={busy || (!dirty && !secret)}>Save Entry</button>
            <button type="button" disabled={busy} onClick={() => { discard(); setSecret(''); setEditing(false); clearSeed(); }}>Discard Changes</button></div>
        </form> : <>
          <div className="vault-field"><span><small>Username / Email</small>{draft.username || '—'}</span>
            <button disabled={!draft.username} onClick={() => copy(draft.username)}><DesignIcon name="vault-copy" /> Copy Username</button></div>
          <div className="vault-field"><span><small>Encrypted Password</small><output className="mono">{revealed || '••••••••••••••••••'}</output></span>
            <div className="actions"><button disabled={verifying} onClick={() => { if (revealed) setRevealed(''); else { setAction('reveal'); setMessage(''); } }}>
              {revealed ? 'Hide Secret' : 'Reveal · Master Password'}</button>
              <button disabled={verifying} onClick={() => { setAction('copy'); setMessage(''); }}><ThemeIcon name="copy" /> Copy Secret</button></div></div>
          {action && <form className="inline-label" onSubmit={(event) => void confirm(event)}>
            <label>Confirm Master Password<input type="password" autoComplete="current-password" maxLength={256} required disabled={verifying}
              value={password} onChange={(event) => setPassword(event.target.value)} /></label>
            <button className="primary" disabled={verifying}>Confirm {action}</button>
            <button type="button" disabled={verifying} onClick={() => { setAction(undefined); setPassword(''); }}>Cancel</button>
          </form>}
          <div className="vault-field"><span><small>Website URL</small>{draft.website || '—'}</span>
            <button disabled={!draft.website} onClick={() => copy(draft.website ?? '')}>Copy URL</button></div>
          <div className="vault-field"><span><small>2FA Recovery Notes</small>{draft.notes || '—'}</span>
            <button disabled={!draft.notes} onClick={() => copy(draft.notes)}>Copy Notes</button></div>
          {message && <p role="status">{message}</p>}
          <section className="dark-card vault-generator"><h3>Inline Password Generator</h3>
            <div className="section-head"><output className="mono">{candidate || 'Generate a new password'}</output>
              <button onClick={() => setCandidate(generatePassword(22, [true, true, true, true]))}>Generate</button></div>
            {candidate && <button className="primary" onClick={() => { setSecret(candidate); setCandidate(''); setEditing(true); }}>Use as New Secret</button>}
          </section>
        </>}
      </>}
    </div>
  </section>;
}
