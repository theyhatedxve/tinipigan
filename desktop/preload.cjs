const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('tinipiganDesktop', {
  status: () => ipcRenderer.invoke('workspace:status'),
  setup: (password) => ipcRenderer.invoke('workspace:setup', password),
  unlock: (password) => ipcRenderer.invoke('workspace:unlock', password),
  lock: () => ipcRenderer.invoke('workspace:lock'),
  listNotes: () => ipcRenderer.invoke('notes:list'),
  saveNote: (note) => ipcRenderer.invoke('notes:save', note),
  listTasks: () => ipcRenderer.invoke('tasks:list'),
  saveTask: (task) => ipcRenderer.invoke('tasks:save', task),
  listOrganization: () => ipcRenderer.invoke('folders:list'),
  saveFolder: (folder) => ipcRenderer.invoke('folders:save', folder),
  moveFolderItem: (move) => ipcRenderer.invoke('folders:move', move),
  listVaultEntries: () => ipcRenderer.invoke('vault:list'),
  saveVaultEntry: (entry) => ipcRenderer.invoke('vault:save', entry),
  revealVaultSecret: (request) => ipcRenderer.invoke('vault:reveal', request),
  copyVaultSecret: (request) => ipcRenderer.invoke('vault:copy', request),
  exportBackup: (request) => ipcRenderer.invoke('backup:export', request),
  restoreBackup: (password) => ipcRenderer.invoke('backup:restore', password),
});
