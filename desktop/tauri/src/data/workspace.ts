import { invoke } from '@tauri-apps/api/core';
import type { Studio } from './studio';

export type Status = 'setup' | 'locked' | 'unlocked';
export type Note = {
  id: string;
  title: string;
  body: string;
  isPinned?: boolean;
  createdAt?: number | null;
  updatedAt?: number | null;
};
export type Task = { id: string; title: string; dueDate: string | null; completed: boolean; reminderAt: number | null; description?: string; priority?: 'low' | 'medium' | 'high'; inProgress?: boolean };
export type Folder = { id: string; name: string; color?: number | null };
export type ItemType = 'note' | 'task' | 'vault';
export type Membership = { type: ItemType; itemId: string; folderId: string };
export type VaultEntry = { id: string; title: string; username: string; notes: string; website?: string; tag?: string };
export type Workspace = { notes: Note[]; tasks: Task[]; folders: Folder[]; memberships: Membership[]; vault: VaultEntry[]; studio: Studio };

export const workspace = {
  status: () => invoke<Status>('workspace_status'),
  open: (password: string, setup: boolean) => invoke<Workspace>('open_workspace', { password, setup }),
  lock: () => invoke<void>('lock_workspace'),
  saveNote: (note: Note) => invoke<Workspace>('save_note', { note }),
  deleteNote: (id: string) => invoke<Workspace>('delete_note', { id }),
  saveTask: (task: Task) => invoke<Workspace>('save_task', { task }),
  saveFolder: (folder: Folder) => invoke<Workspace>('save_folder', { folder }),
  moveItem: (type: ItemType, itemId: string, folderId: string | null) =>
    invoke<Workspace>('move_item', { itemType: type, itemId, folderId }),
  saveVault: (entry: VaultEntry, secret: string | null) => invoke<Workspace>('save_vault', { entry, secret }),
  reveal: (id: string, password: string) => invoke<string>('reveal_secret', { id, password }),
  copy: (id: string, password: string) => invoke<void>('copy_secret', { id, password }),
  exportBackup: (password: string, masterPassword: string) =>
    invoke<number | null>('export_backup', { password, masterPassword }),
  previewBackup: (password: string) => invoke<number | null>('preview_backup', { password }),
  resolveBackupPreview: (restore: boolean) => invoke<Workspace | null>('resolve_backup_preview', { restore }),
  exportVaultCsv: (password: string) => invoke<number | null>('export_vault_csv', { password }),
  clearWorkspace: (password: string, confirmation: string) => invoke<void>('clear_workspace', { password, confirmation }),
};

export function errorMessage(error: unknown): string {
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  return 'Tinipigan could not finish this action.';
}
