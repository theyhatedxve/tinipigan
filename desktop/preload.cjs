const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('tinipiganDesktop', {
  status: () => ipcRenderer.invoke('workspace:status'),
  setup: (password) => ipcRenderer.invoke('workspace:setup', password),
  unlock: (password) => ipcRenderer.invoke('workspace:unlock', password),
  lock: () => ipcRenderer.invoke('workspace:lock'),
  listNotes: () => ipcRenderer.invoke('notes:list'),
  saveNote: (note) => ipcRenderer.invoke('notes:save', note),
  exportBackup: (password) => ipcRenderer.invoke('backup:export', password),
  restoreBackup: (password) => ipcRenderer.invoke('backup:restore', password),
});
