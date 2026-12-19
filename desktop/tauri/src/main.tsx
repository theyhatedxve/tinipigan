import { useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { listen } from '@tauri-apps/api/event';
import { Archive, FileText, FolderOpen, ListTodo, Lock, Shield } from 'lucide-react';
import { BackupDialog } from './components/BackupDialog';
import { errorMessage, workspace, type Status, type Workspace } from './data/workspace';
import { Folders } from './pages/Folders';
import { Notes } from './pages/Notes';
import { Tasks } from './pages/Tasks';
import { Vault } from './pages/Vault';
import logo from '../src-tauri/icons/64x64.png';
import './styles.css';

const tabs = [
  { name: 'Notes', icon: FileText }, { name: 'Tasks', icon: ListTodo },
  { name: 'Folders', icon: FolderOpen }, { name: 'Vault', icon: Shield },
] as const;
type Tab = (typeof tabs)[number]['name'];

function App() {
  const [status, setStatus] = useState<Status>();
  const [data, setData] = useState<Workspace>();
  const [tab, setTab] = useState<Tab>('Notes');
  const [selection, setSelection] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);

  useEffect(() => {
    workspace.status().then(setStatus).catch((failure) => setError(errorMessage(failure)));
  }, []);

  async function run<T>(operation: () => Promise<T>, applied: (value: T) => void) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      applied(await operation());
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  const goTo = useCallback((next: Tab, id = '') => {
    if (dirty && !window.confirm('Discard unsaved changes?')) return;
    setTab(next);
    setSelection(id);
    setDirty(false);
  }, [dirty]);

  useEffect(() => {
    if (status !== 'unlocked') return;
    let active = true;
    const subscription = listen('open-tasks', () => {
      if (active && !busy && !backupOpen && tab !== 'Tasks') goTo('Tasks');
    }).catch(() => undefined);
    return () => {
      active = false;
      void subscription.then((unlisten) => unlisten?.());
    };
  }, [status, busy, backupOpen, tab, goTo]);

  function lock() {
    if (dirty && !window.confirm('Lock and discard unsaved changes?')) return;
    void run(workspace.lock, () => {
      setData(undefined);
      setStatus('locked');
      setBackupOpen(false);
      setTab('Notes');
      setSelection('');
    });
  }

  const editor = {
    selection, busy, onDirty: setDirty,
    run: (operation: () => Promise<Workspace>, applied?: (next: Workspace) => void) => {
      void run(operation, (next) => { setData(next); applied?.(next); });
    },
  };
  return (
    <>
      <header>
        <img src={logo} alt="" width="34" height="34" />
        <h1>Tinipigan</h1>
        {status === 'unlocked' && <>
          <nav aria-label="Workspace">
            {tabs.map(({ name, icon: Icon }) => <button key={name} aria-current={tab === name ? 'page' : undefined}
              disabled={busy} onClick={() => { if (tab !== name) goTo(name); }}><Icon size={16} aria-hidden /> {name}</button>)}
          </nav>
          <button disabled={busy || dirty} onClick={() => setBackupOpen(true)}><Archive size={16} aria-hidden /> Backup</button>
          <button disabled={busy} onClick={lock}><Lock size={16} aria-hidden /> Lock</button>
        </>}
      </header>
      {error && <p className="error" role="alert">{error}</p>}
      {!status && !error && <p className="loading">Opening Tinipigan…</p>}
      {(status === 'setup' || status === 'locked') && (
        <main className="auth">
          <h2>{status === 'setup' ? 'Set up your workspace' : 'Unlock your workspace'}</h2>
          <form className="fields" onSubmit={(event) => {
            event.preventDefault();
            if (status === 'setup' && password !== confirmation) {
              setError('Enter matching master passwords.');
              return;
            }
            void run(async () => {
              try {
                const opened = await workspace.open(password, status === 'setup');
                setStatus('unlocked');
                return opened;
              } catch (failure) {
                setStatus(await workspace.status().catch(() => status));
                throw failure;
              } finally {
                setPassword('');
                setConfirmation('');
              }
            }, setData);
          }}>
            <label>Master password<input type="password" value={password} required maxLength={256}
              autoComplete={status === 'setup' ? 'new-password' : 'current-password'} minLength={status === 'setup' ? 8 : 1}
              disabled={busy} onChange={(event) => setPassword(event.target.value)} /></label>
            {status === 'setup' && <label>Confirm master password<input type="password" value={confirmation}
              autoComplete="new-password" required maxLength={256} minLength={8} disabled={busy}
              onChange={(event) => setConfirmation(event.target.value)} /></label>}
            <button className="primary" disabled={busy}>{busy ? 'Opening…' : status === 'setup' ? 'Create workspace' : 'Unlock'}</button>
          </form>
        </main>
      )}
      {status === 'unlocked' && data && <main className="content">
        {tab === 'Notes' && <Notes key={selection} records={data.notes} {...editor} />}
        {tab === 'Tasks' && <Tasks key={selection} records={data.tasks} {...editor} />}
        {tab === 'Folders' && <Folders data={data} {...editor} openItem={(type, id) => goTo(type === 'note' ? 'Notes' : 'Tasks', id)} />}
        {tab === 'Vault' && <Vault records={data.vault} {...editor} />}
        {backupOpen && <BackupDialog onRestored={setData} onClose={() => setBackupOpen(false)}
          canRestore={data.notes.length + data.tasks.length + data.folders.length + data.vault.length === 0} />}
      </main>}
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
