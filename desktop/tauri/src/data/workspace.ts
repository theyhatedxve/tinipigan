import { invoke } from '@tauri-apps/api/core';

export type Status = 'setup' | 'locked' | 'unlocked';
export type Note = { id: string; title: string; body: string };
export type Task = { id: string; title: string; dueDate: string | null; completed: boolean; reminderAt: number | null };
export type Folder = { id: string; name: string };
export type ItemType = 'note' | 'task';
export type Membership = { type: ItemType; itemId: string; folderId: string };
export type VaultEntry = { id: string; title: string; username: string; notes: string };
export type Workspace = { notes: Note[]; tasks: Task[]; folders: Folder[]; memberships: Membership[]; vault: VaultEntry[] };

export const workspace = {
  status: () => invoke<Status>('workspace_status'),
  open: (password: string, setup: boolean) => invoke<Workspace>('open_workspace', { password, setup }),
  lock: () => invoke<void>('lock_workspace'),
  saveNote: (note: Note) => invoke<Workspace>('save_note', { note }),
  saveTask: (task: Task) => invoke<Workspace>('save_task', { task }),
  saveFolder: (folder: Folder) => invoke<Workspace>('save_folder', { folder }),
  moveItem: (type: ItemType, itemId: string, folderId: string | null) =>
    invoke<Workspace>('move_item', { itemType: type, itemId, folderId }),
  saveVault: (entry: VaultEntry, secret: string | null) => invoke<Workspace>('save_vault', { entry, secret }),
  reveal: (id: string, password: string) => invoke<string>('reveal_secret', { id, password }),
  copy: (id: string, password: string) => invoke<void>('copy_secret', { id, password }),
  exportBackup: (password: string, masterPassword: string) =>
    invoke<number | null>('export_backup', { password, masterPassword }),
  restoreBackup: (password: string) => invoke<Workspace | null>('restore_backup', { password }),
};

export function errorMessage(error: unknown): string {
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  return 'Tinipigan could not finish this action.';
}
