import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import type { ProfilePreferences } from '@mobile-logic/settings/profileDefaults';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { listen } from '@tauri-apps/api/event';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/jetbrains-mono';
import './motion.css';
import { BackupDialog } from './components/BackupDialog';
import { LaunchSplash } from './components/LaunchSplash';
import { Navigation, type Tab } from './components/Navigation';
import { StudioDialog } from './components/StudioUI';
import { loadProfile, saveProfile } from './data/profile';
import { switchThemeWithTransition } from './data/themeTransition';
import { errorMessage, workspace, type Status, type Workspace } from './data/workspace';
import { Budget } from './pages/Budget';
import { Calendar } from './pages/Calendar';
import { CommandCenter } from './pages/CommandCenter';
import { Folders } from './pages/Folders';
import { Generator } from './pages/Generator';
import { Medicine } from './pages/Medicine';
import { Notes } from './pages/Notes';
import { ActivityLogPage } from './pages/ActivityLogPage';
import { Settings, accents, type Accent, type FontScale, type SettingsSection } from './pages/Settings';
import { Tasks } from './pages/Tasks';
import { Unlock } from './pages/Unlock';
import { Vault } from './pages/Vault';
import './styles.css';
import './studios.css';

function App() {
  const [status, setStatus] = useState<Status>();
  const [data, setData] = useState<Workspace>();
  const [tab, setTab] = useState<Tab>('Home');
  const [selection, setSelection] = useState('');
  const [route, setRoute] = useState(0);
  const [seed, setSeed] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [backupMode, setBackupMode] = useState<'export' | 'restore'>();
  const [entering, setEntering] = useState(false);
  const [settingsSection, setSettingsSection] = useState<SettingsSection>('Account');
  const [fontScale, setFontScale] = useState<FontScale>(() => {
    const saved = localStorage.getItem('tinipigan-font-scale');
    return saved === 'small' || saved === 'large' ? saved : 'medium';
  });
  const [profile, setProfile] = useState<ProfilePreferences>(() => loadProfile());

  useEffect(() => {
    localStorage.setItem('tinipigan-font-scale', fontScale);
    document.documentElement.style.fontSize = fontScale === 'small' ? '12px' : fontScale === 'large' ? '14.5px' : '13px';
  }, [fontScale]);
  const [quick, setQuick] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem('desktop-theme') === 'dark');
  const [accent, setAccent] = useState<Accent>(() => accents.find(([name]) => name === localStorage.getItem('desktop-accent'))?.[0] ?? 'Purple');
  const [idle, setIdle] = useState(() => Number(localStorage.getItem('desktop-idle')) || 0);
  const [lastBackup, setLastBackup] = useState(() => localStorage.getItem('desktop-last-backup') ?? '');

  useEffect(() => {
    workspace.status().then(setStatus).catch((failure) => setError(errorMessage(failure)));
  }, []);
  useEffect(() => {
    localStorage.setItem('desktop-theme', dark ? 'dark' : 'light');
    localStorage.setItem('desktop-accent', accent);
    localStorage.setItem('desktop-idle', String(idle));
    localStorage.setItem('desktop-last-backup', lastBackup);
  }, [dark, accent, idle, lastBackup]);

  async function run<T>(operation: () => Promise<T>, applied: (value: T) => void) {
    if (busy) return;
    setBusy(true);
    setError('');
    try { applied(await operation()); }
    catch (failure) { setError(errorMessage(failure)); }
    finally { setBusy(false); }
  }

  const goTo = useCallback((next: Tab, id = '', password = '') => {
    if (next === tab && !id) return;
    if (dirty && !window.confirm('Discard unsaved changes?')) return;
    setError('');
    setSeed(password);
    setTab(next);
    setSelection(id);
    setRoute((previous) => previous + 1);
    setDirty(false);
    setQuick(false);
  }, [dirty, tab]);

  useEffect(() => {
    if (status !== 'unlocked') return;
    let active = true;
    const subscription = listen('open-tasks', () => {
      if (active && !busy && !backupMode && tab !== 'Tasks') goTo('Tasks');
    }).catch(() => undefined);
    return () => {
      active = false;
      void subscription.then((unlisten) => unlisten?.()).catch(() => {});
    };
  }, [status, busy, backupMode, tab, goTo]);

  const lock = useCallback(async () => {
    try {
      await workspace.lock();
      setData(undefined);
      setStatus('locked');
      setTab('Home');
      setSelection('');
      setSeed('');
      setError('');
      setDirty(false);
      setBackupMode(undefined);
      setQuick(false);
    } catch (failure) { setError(errorMessage(failure)); }
  }, []);

  useEffect(() => {
    if (status !== 'unlocked' || !idle || busy || backupMode) return;
    let timer: number;
    const reset = () => { window.clearTimeout(timer); timer = window.setTimeout(() => void lock(), idle * 60000); };
    window.addEventListener('pointerdown', reset);
    window.addEventListener('keydown', reset);
    reset();
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', reset);
      window.removeEventListener('keydown', reset);
    };
  }, [status, idle, lock, busy, backupMode]);

  function backup(restore = false) {
    if (dirty && !window.confirm('Open Backup while there are unsaved edits?')) return;
    setBackupMode(restore ? 'restore' : 'export');
  }

  const editor = {
    selection, busy, error, onDirty: setDirty,
    run: (operation: () => Promise<Workspace>, applied?: (next: Workspace) => void) => {
      void run(operation, (next) => { setData(next); applied?.(next); });
    },
  };
  const accentColor = accents.find(([name]) => name === accent)?.[1];
  const setup = status === 'setup';
  if (entering) return <LaunchSplash message="Decrypting & loading your workspace…" error={error} />;
  if (setup || status === 'locked') return <Unlock setup={setup} busy={busy} error={error} submit={(password) =>
    run(async () => {
      try {
        setEntering(true);
        const [opened] = await Promise.all([
          workspace.open(password, setup),
          new Promise((resolve) => window.setTimeout(resolve, 900)),
        ]);
        return opened;
      }
      catch (failure) {
        setEntering(false);
        setStatus(await workspace.status().catch(() => status));
        throw failure;
      }
    }, (opened) => { setData(opened); setStatus('unlocked'); setEntering(false); })} />;
  if (!data) return <LaunchSplash message="Opening Tinipigan…" error={error} />;
  const canRestore = data.notes.length + data.tasks.length + data.folders.length + data.vault.length
    + data.studio.finance.wallets.length + data.studio.finance.envelopes.length + data.studio.finance.goals.length
    + data.studio.finance.bills.length + data.studio.events.length + data.studio.medicines.length === 0;
  return <div className="app-shell" data-theme={dark ? 'dark' : 'light'}
    style={{ '--accent-choice': accentColor } as CSSProperties}>
    <Navigation active={tab} data={data} profile={profile} busy={busy} dark={dark}
      onToggleTheme={(event) => switchThemeWithTransition(() => flushSync(() => setDark((prev) => !prev)), event)}
      onOpenProfile={() => { setSettingsSection('Account'); goTo('Settings'); }}
      onGo={(nextTab, id) => { if (nextTab === 'Settings') setSettingsSection('Account'); goTo(nextTab, id); }}
      onLock={() => {
      if (!dirty || window.confirm('Lock and discard unsaved changes?')) void lock();
    }} />
    <main className="app-content">
      {error && <p className="error app-error" role="alert">{error}</p>}
      <div className="screen-enter" key={tab}>
      {tab === 'Home' && <CommandCenter data={data} {...editor} onGo={goTo} backup={() => backup()} quick={() => setQuick(true)} idle={idle} lastBackup={lastBackup} />}
      {tab === 'Budget' && <Budget finance={data.studio.finance} {...editor} />}
      {tab === 'Medicine' && <Medicine studio={data.studio} {...editor} />}
      {tab === 'Calendar' && <Calendar data={data} {...editor} onTask={(id) => goTo('Tasks', id || 'new')} />}
      {tab === 'Notes' && <Notes key={route} data={data} {...editor} />}
      {tab === 'Tasks' && <Tasks key={route} records={data.tasks} {...editor} />}
      {tab === 'Folders' && <Folders key={route} data={data} {...editor}
        openItem={(type, id) => goTo(type === 'note' ? 'Notes' : type === 'vault' ? 'Vault' : 'Tasks', id)} />}
      {tab === 'Vault' && <Vault key={route} data={data} {...editor} seed={seed} clearSeed={() => setSeed('')} />}
      {tab === 'Generator' && <Generator onUseInVault={(password) => goTo('Vault', 'new', password)} />}
      {tab === 'Activity' && <ActivityLogPage activity={data.studio.activity} />}
      {tab === 'Settings' && <Settings key={settingsSection} initialSection={settingsSection}
        profile={profile} onSaveProfile={(next) => setProfile(saveProfile(next))}
        dark={dark} accent={accent} fontScale={fontScale} idle={idle}
        setDark={(value, event) => {
          if (value !== dark) switchThemeWithTransition(() => flushSync(() => setDark(value)), event);
        }} setAccent={setAccent} setFontScale={setFontScale} setIdle={setIdle}
        backup={backup} canRestore={canRestore} onReset={() => void lock()} />}
      </div>
      {quick && <StudioDialog title="Quick Capture" busy={busy} onClose={() => setQuick(false)}>
        <div className="actions"><button onClick={() => goTo('Notes', 'new')}>New Note</button>
          <button onClick={() => goTo('Tasks', 'new')}>New Task</button>
          <button onClick={() => goTo('Vault', 'new')}>New Vault Login</button></div>
      </StudioDialog>}
      {backupMode && <BackupDialog initialRestore={backupMode === 'restore'} onRestored={setData} onClose={() => setBackupMode(undefined)}
        onExported={() => setLastBackup(new Date().toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }))} canRestore={canRestore} />}
    </main>
  </div>;
}

createRoot(document.getElementById('root')!).render(<App />);
