import type { DesktopFolder, DesktopOrganization, FolderMove } from '../../components/DesktopFoldersPanel';
import type { DesktopNote } from '../../components/DesktopNotesPanel';
import type { DesktopTask } from '../../components/DesktopTasksPanel';

export type WorkspaceStatus = 'setup' | 'locked' | 'unlocked';
export type DesktopVaultEntry = {
  id: string;
  title: string;
  username: string;
  notes: string;
};
export type DesktopVaultSaveInput = DesktopVaultEntry & { secret: string | null };
export type VaultSecretRequest = { id: string; password: string };
export type ExportBackupRequest = { backupPassword: string; masterPassword: string };

export type DesktopBridge = {
  status: () => Promise<WorkspaceStatus>;
  setup: (password: string) => Promise<void>;
  unlock: (password: string) => Promise<void>;
  lock: () => Promise<void>;
  listNotes: () => Promise<DesktopNote[]>;
  saveNote: (note: DesktopNote) => Promise<DesktopNote>;
  listTasks: () => Promise<DesktopTask[]>;
  saveTask: (task: DesktopTask) => Promise<DesktopTask>;
  listOrganization: () => Promise<DesktopOrganization>;
  saveFolder: (folder: DesktopFolder) => Promise<DesktopFolder>;
  moveFolderItem: (move: FolderMove) => Promise<void>;
  listVaultEntries: () => Promise<DesktopVaultEntry[]>;
  saveVaultEntry: (entry: DesktopVaultSaveInput) => Promise<DesktopVaultEntry>;
  revealVaultSecret: (request: VaultSecretRequest) => Promise<string>;
  copyVaultSecret: (request: VaultSecretRequest) => Promise<boolean>;
  exportBackup: (request: ExportBackupRequest) => Promise<number | null>;
  restoreBackup: (password: string) => Promise<number | null>;
};

export function getDesktopBridge(): DesktopBridge | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as Window & { tinipiganDesktop?: DesktopBridge }).tinipiganDesktop;
}
