import { Download, FileSpreadsheet, Trash2, Upload } from 'lucide-react';
import { DesignIcon } from '../components/StudioUI';
import type { SettingsAction } from './SettingsActions';

export function SettingsDataSection({
  canRestore,
  onBackup,
  onAction,
}: {
  canRestore: boolean;
  onBackup: (restore: boolean) => void;
  onAction: (action: SettingsAction) => void;
}) {
  return (
    <div>
      <div className="settings-row">
        <div className="settings-row-lead">
          <Download size={16} className="settings-row-icon" aria-hidden="true" />
          <div className="settings-row-copy">
            <span className="settings-row-eyebrow">SAFE BACKUP</span>
            <strong>Encrypted backup</strong>
            <p>
              A single protected archive for backing up Tinipigan or moving your workspace
              to another device.
            </p>
          </div>
        </div>
        <div className="settings-row-stack">
          <button type="button" onClick={() => onBackup(false)}>
            <Download size={14} aria-hidden="true" />
            Export Backup
          </button>
          <button type="button" disabled={!canRestore} onClick={() => onBackup(true)}>
            <Upload size={14} aria-hidden="true" />
            Import Backup
          </button>
        </div>
      </div>

      <div className="settings-row">
        <div className="settings-row-lead">
          <FileSpreadsheet size={16} className="settings-row-icon" aria-hidden="true" />
          <div className="settings-row-copy">
            <span className="settings-row-eyebrow">PLAIN TEXT TOOLS</span>
            <strong>CSV files</strong>
            <p>
              Export Vault entries as CSV. CSV files are readable by anyone with the file,
              including saved passwords.
            </p>
          </div>
        </div>
        <div className="settings-row-stack">
          <button type="button" onClick={() => onAction('csv')}>
            <FileSpreadsheet size={14} aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="settings-row">
        <div className="settings-row-lead">
          <Trash2 size={16} className="settings-row-icon is-danger" aria-hidden="true" />
          <div className="settings-row-copy">
            <span className="settings-row-eyebrow is-danger">DANGER ZONE</span>
            <strong>Reset workspace</strong>
            <p>Permanently delete local Tinipigan data on this device and return to setup.</p>
          </div>
        </div>
        <div className="settings-row-control">
          <button
            type="button"
            className="settings-danger-btn"
            onClick={() => onAction('reset')}
          >
            <Trash2 size={14} aria-hidden="true" />
            Reset Workspace
          </button>
        </div>
      </div>
    </div>
  );
}

export function SettingsAboutSection() {
  return (
    <div>
      <div className="settings-row">
        <div className="settings-row-copy">
          <strong>App</strong>
          <p>Tinipigan desktop workspace wordmark.</p>
        </div>
        <div className="settings-row-control">
          <span className="brand" style={{ paddingLeft: 0 }}>
            <span className="brand-icon"><DesignIcon name="light-logo" /></span>
            <strong>Tinipigan</strong>
          </span>
        </div>
      </div>
      <div className="settings-row">
        <div className="settings-row-copy"><strong>Version</strong></div>
        <div className="settings-row-control">
          <span className="settings-version-pill mono">v1.6.0</span>
        </div>
      </div>
      <div className="settings-row">
        <div className="settings-row-copy"><strong>Platform</strong></div>
        <div className="settings-row-control">
          <span className="muted">Tauri v2 · SQLCipher Local</span>
        </div>
      </div>
      <div className="settings-row">
        <div className="settings-row-copy"><strong>Description</strong></div>
        <div className="settings-row-control">
          <span className="muted">Local-first password vault and Life OS.</span>
        </div>
      </div>
      <p className="settings-about-foot">Tinipigan · Encrypted local-only workspace.</p>
    </div>
  );
}
