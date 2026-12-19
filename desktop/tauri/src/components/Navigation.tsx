import { useEffect, useId, useState, type FormEvent } from 'react';
import { DesignIcon, ThemeIcon } from './StudioUI';
import type { Workspace } from '../data/workspace';

export const tabs = [
  ['Home', 'Command Center', 'home'], ['Budget', 'Budget & Wallets', 'wallet'], ['Vault', 'Encrypted Vault', 'key'],
  ['Medicine', 'Medicine Tracker', 'pill'], ['Notes', 'Notes', 'note'], ['Tasks', 'Tasks', 'check'],
  ['Calendar', 'Calendar', 'cal'], ['Folders', 'Folders & Favorites', 'folder'], ['Generator', 'Password Generator', 'shield'],
  ['Settings', 'Settings & Backup', 'settings'],
] as const;
export type Tab = typeof tabs[number][0];

export function Navigation({ active, data, busy, onGo, onLock }: {
  active: Tab; data: Workspace; busy: boolean; onGo: (tab: Tab, id?: string) => void; onLock: () => void;
}) {
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchId = useId();
  const records = [
    ...data.notes.map((item) => ({ ...item, tab: 'Notes' as const })),
    ...data.tasks.map((item) => ({ ...item, tab: 'Tasks' as const })),
    ...data.vault.map((item) => ({ ...item, tab: 'Vault' as const })),
    ...data.folders.map((item) => ({ id: item.id, title: item.name, tab: 'Folders' as const })),
  ];
  const results = query.trim() ? [
    ...tabs.filter(([, label]) => label.toLowerCase().includes(query.trim().toLowerCase()))
      .map(([tab, title]) => ({ tab, title, id: '' })),
    ...records.filter(({ title }) => title.toLowerCase().includes(query.trim().toLowerCase())),
  ].slice(0, 7) : [];
  useEffect(() => {
    function focus(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
        window.requestAnimationFrame(() => document.getElementById(searchId)?.focus());
      }
    }
    window.addEventListener('keydown', focus);
    return () => window.removeEventListener('keydown', focus);
  }, [searchId]);

  function open(event: FormEvent) {
    event.preventDefault();
    const result = results[0];
    if (result && !busy) {
      onGo(result.tab, result.id);
      setQuery('');
      setSearchOpen(false);
    }
  }
  const counts: Partial<Record<Tab, number>> = {
    Vault: data.vault.length, Notes: data.notes.length, Tasks: data.tasks.filter((task) => !task.completed).length,
    Medicine: data.studio.medicines.filter((item) => item.stock <= item.lowStock).length,
  };
  return <aside className="app-sidebar">
    <div className="brand"><span className="brand-icon"><DesignIcon name="light-logo" /></span>
      <span><strong>Tinipigan</strong><small>Local Life OS</small></span>
    </div>
    {(active === 'Home' || searchOpen) && <form className="nav-search" role="search" onSubmit={open}>
      <label><ThemeIcon name="search" /><input id={searchId} aria-label="Search workspace" placeholder="Search…" value={query}
        onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => {
          if (event.key === 'Escape') { setQuery(''); setSearchOpen(false); }
        }} />
        <kbd>Ctrl K</kbd></label>
      {query.trim() && <div className="search-results">
        {results.map((result) => <button type="button" key={result.tab + result.id} disabled={busy} onClick={() => {
          onGo(result.tab, result.id); setQuery(''); setSearchOpen(false);
        }}>{result.title}<small>{result.id && result.tab}</small></button>)}
        {results.length === 0 && <small>No results</small>}
      </div>}
    </form>}
    <nav aria-label="Workspace">
      {tabs.map(([tab, label, icon]) => <div key={tab}>
        {tab === 'Folders' && <small className="nav-group">Library</small>}
        <button disabled={busy} onClick={() => onGo(tab)} aria-current={active === tab ? 'page' : undefined}>
          {tab === 'Home' && active !== 'Home' ? <span className="theme-icon"><DesignIcon name="home-idle" /><DesignIcon name="dark-home" /></span> :
            active === tab && tab !== 'Home' && tab !== 'Settings' ? <span className="theme-icon">
              <DesignIcon name={tab === 'Generator' ? 'generator-active' : icon + '-active'} /><DesignIcon name={'dark-' + icon} />
            </span> : <ThemeIcon name={icon} />}
          <span>{label}</span>{Boolean(counts[tab]) && <small className={'count ' + (tab === 'Medicine' ? 'warning' : '')}>{counts[tab]}</small>}
        </button>
      </div>)}
    </nav>
    <div className="sidebar-footer"><span><i /> SQLCipher Local</span>
      <button type="button" disabled={busy} onClick={onLock}><ThemeIcon name="lock" /> Lock</button></div>
  </aside>;
}
