import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { DesignIcon, Empty } from '../components/StudioUI';
import type { Studio } from '../data/studio';
import { SettingsActions, type SettingsAction } from './SettingsActions';

export const accents = [
  ['Purple', '#591fb7'], ['Sage', '#2d795a'], ['Clay', '#a34933'], ['Slate', '#236098'], ['Moss', '#4c710e'], ['Dusk', '#7053a0'],
] as const;
export type Accent = typeof accents[number][0];
const sections = ['Account & Profile', 'Appearance & Themes', 'Security & Auto-Lock', 'Data & Backup (AES)', 'Activity Log', 'Updates & About'] as const;

export function Settings({ dark, accent, idle, activity, setDark, setAccent, setIdle, backup, canRestore, onReset, onBack }: {
  dark: boolean; accent: Accent; idle: number; activity: Studio['activity']; setDark: (value: boolean) => void;
  setAccent: (value: Accent) => void; setIdle: (value: number) => void; backup: (restore: boolean) => void; canRestore: boolean;
  onReset: () => void;
  onBack: () => void;
}) {
  const [section, setSection] = useState<typeof sections[number]>('Appearance & Themes');
  const [action, setAction] = useState<SettingsAction>();
  const backupPanel = <section className="zone"><h2>Safe Encrypted Backup (AES-256-GCM)</h2>
    <p className="muted">Exports your Vault, finance ledger, medicine records, calendar, notes, and tasks to a passphrase-protected archive.</p>
    <div className="actions"><button className="primary" onClick={() => backup(false)}>Export Encrypted Archive</button>
      <button disabled={!canRestore} onClick={() => backup(true)}>Preview & Restore Backup</button>
      <button onClick={() => setAction('csv')}>Export Vault CSV</button></div>
    {!canRestore && <p className="muted">Restore is available in an empty workspace.</p>}
  </section>;
  const resetPanel = <section className="zone"><div className="notice reset-notice">
    <span><strong>Reset Local Workspace</strong><small>Removes the encrypted workspace records from this device.</small></span>
    <button onClick={() => setAction('reset')}>Reset Workspace</button>
  </div></section>;
  const activityPanel = <section><div className="section-head"><h2>Activity Log</h2><small className="mono success">Local only</small></div>
    {activity.length === 0 && <Empty>New workspace activity will appear here.</Empty>}
    {activity.map((entry, index) => <div className="data-row" key={entry.at + ':' + index}>
      <span>{entry.label}</span><time className="muted" dateTime={new Date(entry.at).toISOString()}>{new Date(entry.at).toLocaleString('en-PH', {
        month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
      })}</time>
    </div>)}
  </section>;
  return <section className="settings-studio">
    <nav className="settings-menu" aria-label="Settings">
      <h2><span className="brand-icon"><DesignIcon name="light-logo" /></span> Settings</h2>
      {sections.map((name) => <button key={name} aria-current={section === name ? 'page' : undefined} onClick={() => setSection(name)}>{name}</button>)}
      <button className="settings-back" onClick={onBack}><ArrowLeft size={15} /> Back to Workspace</button>
    </nav>
    <div className="studio-main settings-main">
      <h1>{section}</h1>
      {section === 'Appearance & Themes' && <>
        <p className="muted">Choose a theme and accent for your local workspace.</p>
        <section><h2>Theme</h2><div className="segments"><button aria-pressed={!dark} onClick={() => setDark(false)}>Warm Atelier</button>
          <button aria-pressed={dark} onClick={() => setDark(true)}>Obsidian Dark</button></div></section>
        <section className="zone"><h2>Accent Preset</h2><div className="accent-options">{accents.map(([name, color]) =>
          <button key={name} aria-pressed={accent === name} onClick={() => setAccent(name)}>
            <i style={{ background: color }} />{name}</button>)}</div></section>
        {backupPanel}
        {resetPanel}
      </>}
      {section === 'Data & Backup (AES)' && <>{backupPanel}{resetPanel}</>}
      {section === 'Security & Auto-Lock' && <section className="fields">
        <p className="muted">The master password protects this Windows workspace. Save open edits before stepping away.</p>
        <label>Lock after inactivity<select value={idle} onChange={(event) => setIdle(Number(event.target.value))}>
          <option value="0">Manual lock</option><option value="1">1 minute</option><option value="5">5 minutes</option>
          <option value="15">15 minutes</option><option value="30">30 minutes</option>
        </select></label>
      </section>}
      {section === 'Account & Profile' && <p className="muted">This Windows workspace uses a local master password and local records.</p>}
      {section === 'Activity Log' && activityPanel}
      {section === 'Updates & About' && <p className="muted">Tinipigan for Windows · Tauri v2</p>}
    </div>
    {section !== 'Activity Log' && <aside className="studio-aside">{activityPanel}</aside>}
    {action && <SettingsActions action={action} onClose={() => setAction(undefined)} onReset={onReset} />}
  </section>;
}
