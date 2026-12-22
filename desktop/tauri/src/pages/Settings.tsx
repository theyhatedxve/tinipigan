import type { ProfilePreferences } from '@mobile-logic/settings/profileDefaults';
import { Database, Info, Moon, Palette, ShieldCheck, Sun, User } from 'lucide-react';
import { useState } from 'react';
import { AccountProfileSection } from './AccountProfileSection';
import { SettingsActions, type SettingsAction } from './SettingsActions';
import { SettingsAboutSection, SettingsDataSection } from './SettingsDataSection';
import '../settings.css';

export const accents = [
  ['Purple', '#591fb7'],
  ['Sage', '#2d795a'],
  ['Clay', '#a34933'],
  ['Slate', '#236098'],
  ['Moss', '#4c710e'],
  ['Dusk', '#7053a0'],
] as const;

export type Accent = typeof accents[number][0];
export type FontScale = 'small' | 'medium' | 'large';

const railItems = [
  { id: 'Account', label: 'Account', icon: User },
  { id: 'Appearance', label: 'Appearance', icon: Palette },
  { id: 'Security', label: 'Security', icon: ShieldCheck },
  { id: 'Data', label: 'Data', icon: Database },
  { id: 'About', label: 'About', icon: Info },
] as const;

export type SettingsSection = typeof railItems[number]['id'];

export function Settings({
  initialSection = 'Account',
  profile,
  onSaveProfile,
  dark,
  accent,
  fontScale,
  idle,
  setDark,
  setAccent,
  setFontScale,
  setIdle,
  backup,
  canRestore,
  onReset,
}: {
  initialSection?: SettingsSection;
  profile: ProfilePreferences;
  onSaveProfile: (next: ProfilePreferences) => void;
  dark: boolean;
  accent: Accent;
  fontScale: FontScale;
  idle: number;
  setDark: (value: boolean, event?: React.MouseEvent<HTMLButtonElement>) => void;
  setAccent: (value: Accent) => void;
  setFontScale: (value: FontScale) => void;
  setIdle: (value: number) => void;
  backup: (restore: boolean) => void;
  canRestore: boolean;
  onReset: () => void;
}) {
  const [section, setSection] = useState<SettingsSection>(initialSection);
  const [action, setAction] = useState<SettingsAction>();

  return (
    <section className="settings-page">
      <header className="settings-page-head">
        <div>
          <h1>Settings</h1>
          <p>Manage account, appearance, security, backup, and reset options.</p>
        </div>
      </header>

      <div className="settings-layout">
        <nav className="settings-rail" aria-label="Settings sections">
          {railItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-current={section === id ? 'page' : undefined}
              onClick={() => setSection(id)}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="settings-panel" key={section}>
          {section === 'Account' && (
            <AccountProfileSection profile={profile} onSave={onSaveProfile} />
          )}

          {section === 'Appearance' && (
            <div>
              <div className="settings-row">
                <div className="settings-row-copy">
                  <strong>Theme</strong>
                  <p>Switch between light and dark workspace surfaces.</p>
                </div>
                <div className="settings-row-control">
                  <button
                    type="button"
                    className="settings-choice"
                    aria-pressed={!dark}
                    onClick={(event) => setDark(false, event)}
                  >
                    <Sun size={14} aria-hidden="true" />
                    Light
                  </button>
                  <button
                    type="button"
                    className="settings-choice"
                    aria-pressed={dark}
                    onClick={(event) => setDark(true, event)}
                  >
                    <Moon size={14} aria-hidden="true" />
                    Dark
                  </button>
                </div>
              </div>

              <div className="settings-row">
                <div className="settings-row-copy">
                  <strong>Accent color</strong>
                  <p>Applied to active controls, selections, and primary actions.</p>
                </div>
                <div className="settings-row-control">
                  <div className="settings-accent-grid">
                    {accents.map(([name, color]) => (
                      <button
                        key={name}
                        type="button"
                        className="settings-choice"
                        aria-pressed={accent === name}
                        onClick={() => setAccent(name)}
                      >
                        <i style={{ background: color }} />
                        {name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="settings-row">
                <div className="settings-row-copy">
                  <strong>Font size</strong>
                  <p>Adjust text density across the desktop workspace.</p>
                </div>
                <div className="settings-row-control">
                  {(['small', 'medium', 'large'] as const).map((size) => (
                    <button
                      key={size}
                      type="button"
                      className="settings-choice"
                      aria-pressed={fontScale === size}
                      onClick={() => setFontScale(size)}
                    >
                      {size[0].toUpperCase() + size.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {section === 'Security' && (
            <div>
              <div className="settings-row">
                <div className="settings-row-copy">
                  <strong>Auto-lock</strong>
                  <p>Lock Tinipigan after this many minutes without activity.</p>
                </div>
                <div className="settings-row-control">
                  <select
                    className="settings-input"
                    aria-label="Auto-lock timeout"
                    style={{ minWidth: 140 }}
                    value={idle}
                    onChange={(event) => setIdle(Number(event.target.value))}
                  >
                    <option value={0}>Manual lock</option>
                    <option value={1}>1 min</option>
                    <option value={5}>5 min</option>
                    <option value={15}>15 min</option>
                    <option value={30}>30 min</option>
                  </select>
                </div>
              </div>

              <div className="settings-row">
                <div className="settings-row-copy">
                  <strong>Clipboard clearing</strong>
                  <p>
                    Copied secrets clear automatically after timeout. Windows clipboard history
                    and cloud sync can still keep their own copies outside Tinipigan.
                  </p>
                </div>
              </div>

              <div className="settings-row">
                <div className="settings-row-copy">
                  <strong>Encryption &amp; master password</strong>
                  <p>
                    Protected locally with SQLCipher. All records remain encrypted on disk whenever
                    this workspace is locked.
                  </p>
                </div>
              </div>
            </div>
          )}

          {section === 'Data' && (
            <SettingsDataSection canRestore={canRestore} onBackup={backup} onAction={setAction} />
          )}

          {section === 'About' && <SettingsAboutSection />}
        </div>
      </div>

      {action && (
        <SettingsActions action={action} onClose={() => setAction(undefined)} onReset={onReset} />
      )}
    </section>
  );
}
