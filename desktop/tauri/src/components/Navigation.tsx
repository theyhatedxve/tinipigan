import { useEffect, useId, useState, type FormEvent } from 'react';
import { ChevronRight, History, Moon, Settings, Sun } from 'lucide-react';
import type { ProfilePreferences } from '@mobile-logic/settings/profileDefaults';
import { DesignIcon, ThemeIcon } from './StudioUI';
import type { Workspace } from '../data/workspace';

export const moduleTabs = [
  ['Home', 'Dashboard', 'home'],
  ['Vault', 'Vault', 'key'],
  ['Notes', 'Notes', 'note'],
  ['Tasks', 'Tasks', 'check'],
  ['Calendar', 'Calendar', 'cal'],
  ['Budget', 'Budget', 'wallet'],
  ['Medicine', 'Medicine', 'pill'],
] as const;

export const toolTabs = [
  ['Folders', 'Folders', 'folder'],
  ['Generator', 'Generate Password', 'shield'],
] as const;

export const tabs = [
  ...moduleTabs,
  ...toolTabs,
  ['Activity', 'Activity Log', 'clock'],
  ['Settings', 'Settings', 'settings'],
] as const;
export type Tab = typeof tabs[number][0];

export function Navigation({
  active,
  data,
  profile,
  busy,
  dark,
  onToggleTheme,
  onOpenProfile,
  onGo,
  onLock,
}: {
  active: Tab;
  data: Workspace;
  profile: ProfilePreferences;
  busy: boolean;
  dark: boolean;
  onToggleTheme: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onOpenProfile: () => void;
  onGo: (tab: Tab, id?: string) => void;
  onLock: () => void;
}) {
  const [query, setQuery] = useState('');
  const searchId = useId();

  const records = [
    ...data.notes.map((item) => ({ ...item, tab: 'Notes' as const })),
    ...data.tasks.map((item) => ({ ...item, tab: 'Tasks' as const })),
    ...data.vault.map((item) => ({ ...item, tab: 'Vault' as const })),
    ...data.folders.map((item) => ({ id: item.id, title: item.name, tab: 'Folders' as const })),
  ];
  const needle = query.trim().toLowerCase();
  const results = needle
    ? [
        ...tabs.filter(([, label]) => label.toLowerCase().includes(needle))
          .map(([tab, title]) => ({ tab, title, id: '' })),
        ...records.filter(({ title }) => title.toLowerCase().includes(needle)),
      ].slice(0, 7)
    : [];

  useEffect(() => {
    function focus(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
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
    }
  }

  const counts: Partial<Record<Tab, number>> = {
    Vault: data.vault.length,
    Notes: data.notes.length,
    Tasks: data.tasks.filter((task) => !task.completed).length,
    Calendar: data.studio.events.length,
    Medicine: data.studio.medicines.filter((item) => item.stock <= item.lowStock).length,
    Folders: data.folders.length,
  };

  function renderNavButton([tab, label, icon]: readonly [Tab, string, string]) {
    const isActive = active === tab;
    const count = counts[tab];

    return (
      <button
        key={tab}
        type="button"
        disabled={busy}
        onClick={() => onGo(tab)}
        aria-current={isActive ? 'page' : undefined}
      >
        {tab === 'Home' && !isActive ? (
          <span className="theme-icon">
            <DesignIcon name="home-idle" />
            <DesignIcon name="dark-home" />
          </span>
        ) : isActive && tab !== 'Home' && tab !== 'Settings' ? (
          <span className="theme-icon">
            <DesignIcon name={tab === 'Generator' ? 'generator-active' : icon + '-active'} />
            <DesignIcon name={'dark-' + icon} />
          </span>
        ) : (
          <ThemeIcon name={icon} />
        )}
        <span>{label}</span>
        {Boolean(count) && (
          <small className={'count' + (tab === 'Medicine' ? ' warning' : '')}>{count}</small>
        )}
      </button>
    );
  }

  return (
    <aside className="app-sidebar">
      <div className="brand">
        <span className="brand-icon"><DesignIcon name="light-logo" /></span>
        <span className="brand-copy">
          <strong>Tinipigan</strong>
          <small>Local Life OS</small>
        </span>
        <button
          type="button"
          className="nav-theme-btn"
          aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
          onClick={(event) => onToggleTheme(event)}
        >
          {dark ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
        </button>
      </div>

      <button
        type="button"
        className="nav-profile-btn"
        aria-label="Open account and profile settings"
        disabled={busy}
        onClick={onOpenProfile}
      >
        <span className="nav-profile-avatar" style={{ background: profile.avatarColor }}>
          {profile.avatarDataUrl ? (
            <img src={profile.avatarDataUrl} alt="" />
          ) : (
            profile.avatarInitials
          )}
        </span>
        <span className="nav-profile-copy">
          <strong>{profile.displayName}</strong>
          <small>Account &amp; Profile</small>
        </span>
        <ChevronRight size={14} aria-hidden="true" />
      </button>

      <form className="nav-search" role="search" onSubmit={open}>
        <label>
          <ThemeIcon name="search" />
          <input
            id={searchId}
            aria-label="Search workspace"
            placeholder="Search…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setQuery('');
            }}
          />
          <kbd>Ctrl K</kbd>
        </label>
        {needle && (
          <div className="search-results">
            {results.map((result) => (
              <button
                type="button"
                key={result.tab + result.id}
                disabled={busy}
                onClick={() => {
                  onGo(result.tab, result.id);
                  setQuery('');
                }}
              >
                {result.title}
                <small>{result.id && result.tab}</small>
              </button>
            ))}
            {results.length === 0 && <small>No results</small>}
          </div>
        )}
      </form>

      <nav aria-label="Workspace">
        <small className="nav-group">MODULES</small>
        {moduleTabs.map(renderNavButton)}
        <small className="nav-group">TOOLS</small>
        {toolTabs.map(renderNavButton)}
      </nav>

      <div className="sidebar-footer-stack">
        <button
          type="button"
          className="sidebar-utility-btn"
          aria-current={active === 'Activity' ? 'page' : undefined}
          disabled={busy}
          onClick={() => onGo('Activity')}
        >
          <History size={15} aria-hidden="true" />
          <span>Activity Log</span>
        </button>
        <button
          type="button"
          className="sidebar-utility-btn"
          aria-current={active === 'Settings' ? 'page' : undefined}
          disabled={busy}
          onClick={() => onGo('Settings')}
        >
          <Settings size={15} aria-hidden="true" />
          <span>Settings</span>
        </button>
        <div className="sidebar-footer">
          <span><i /> SQLCipher Local</span>
          <button type="button" disabled={busy} onClick={onLock}>
            <ThemeIcon name="lock" /> Lock
          </button>
        </div>
      </div>
    </aside>
  );
}
