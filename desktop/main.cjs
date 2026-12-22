/* global __dirname */
const { app, BrowserWindow, clipboard, dialog, ipcMain, net, Notification, powerMonitor, protocol, session } = require('electron');
const { extname, join, resolve, sep } = require('node:path');
const { pathToFileURL } = require('node:url');
const { BACKUP_EXTENSION } = require('./backup.cjs');
const { createReminderScheduler } = require('./reminder-scheduler.cjs');
const { createWorkspace } = require('./workspace.cjs');

const origin = 'tinipigan://app';
const rendererDirectory = join(__dirname, 'dist');
const verifyStorage = process.argv.includes('--verify-storage');
let window;

const profile = app.commandLine.getSwitchValue('user-data-dir');
if (profile) app.setPath('userData', resolve(profile));

protocol.registerSchemesAsPrivileged([
  { scheme: 'tinipigan', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

function serveRenderer(request) {
  const url = new URL(request.url);
  if (url.host !== 'app') return new Response(null, { status: 404 });
  const pathname = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
  const file = resolve(rendererDirectory, `.${pathname}`);
  if (!file.startsWith(`${rendererDirectory}${sep}`)) return new Response(null, { status: 404 });
  return net.fetch(pathToFileURL(file).href).then((response) => {
    const headers = new Headers(response.headers);
    headers.set('Content-Security-Policy', [
      "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:", "object-src 'none'", "base-uri 'none'", "form-action 'none'",
    ].join('; '));
    return new Response(response.body, { status: response.status, headers });
  }).catch(() => new Response(null, { status: 404 }));
}

function handle(channel, action) {
  ipcMain.handle(channel, (event, value) => {
    const frame = event.senderFrame;
    if (event.sender !== window?.webContents || !frame || frame.parent ||
        frame.url.split(/[?#]/, 1)[0] !== `${origin}/`) {
      throw new Error('Untrusted desktop request.');
    }
    return action(value);
  });
}

function checkPassword(password, minimum) {
  if (typeof password !== 'string' || password.length < minimum || password.length > 256) {
    throw new Error('Invalid password length.');
  }
}

function showTaskNotification() {
  if (!Notification.isSupported()) return false;
  const notification = new Notification({ title: 'Tinipigan', body: 'A task reminder is due.' });
  notification.on('click', () => {
    if (window?.isMinimized()) window.restore();
    window?.focus();
  });
  notification.show();
  return true;
}

const CLIPBOARD_CLEAR_MS = 30_000;
let clipboardTimer;
let lastCopiedSecret = null;

function clearCopiedSecret() {
  clearTimeout(clipboardTimer);
  clipboardTimer = undefined;
  if (lastCopiedSecret !== null && clipboard.readText() === lastCopiedSecret) {
    clipboard.clear();
  }
  lastCopiedSecret = null;
}

function copySecretTemporarily(secret) {
  clearCopiedSecret();
  lastCopiedSecret = secret;
  clipboard.writeText(secret);
  clipboardTimer = setTimeout(clearCopiedSecret, CLIPBOARD_CLEAR_MS);
}

function readSecretFromRequest(workspace, request) {
  if (!request || typeof request.id !== 'string') throw new Error('Choose a valid Vault entry.');
  checkPassword(request.password, 1);
  return workspace.readVaultSecret(request.id, request.password);
}

function connectBackup(workspace, reminders) {
  const filters = [{ name: 'Tinipigan Desktop Backup', extensions: [BACKUP_EXTENSION] }];

  handle('backup:export', async (request) => {
    if (!request || typeof request !== 'object') throw new Error('Invalid backup request.');
    checkPassword(request.backupPassword, 8);
    checkPassword(request.masterPassword, 1);
    if (workspace.status() !== 'unlocked') throw new Error('Unlock Tinipigan first.');
    workspace.verifyPassword(request.masterPassword);
    const date = new Date().toISOString().slice(0, 10);
    const { canceled, filePath } = await dialog.showSaveDialog(window, {
      title: 'Export encrypted backup', filters,
      defaultPath: `Tinipigan-${date}.${BACKUP_EXTENSION}`,
    });
    if (canceled || !filePath) return null;
    if (extname(filePath).toLowerCase() !== `.${BACKUP_EXTENSION}`) {
      throw new Error('Choose a Tinipigan desktop backup file.');
    }
    return workspace.exportBackup(filePath, request.backupPassword);
  });

  handle('backup:restore', async (password) => {
    checkPassword(password, 8);
    if (workspace.status() !== 'unlocked') throw new Error('Unlock Tinipigan first.');
    const { canceled, filePaths } = await dialog.showOpenDialog(window, {
      title: 'Choose an encrypted backup', filters, properties: ['openFile'],
    });
    if (canceled || !filePaths[0]) return null;
    const count = workspace.restoreBackup(filePaths[0], password);
    reminders.refresh();
    return count;
  });
}

function connectWorkspace(workspace, reminders, lockWorkspace) {
  handle('workspace:status', () => workspace.status());
  handle('workspace:setup', (password) => {
    checkPassword(password, 8);
    workspace.setup(password);
    reminders.refresh();
  });
  handle('workspace:unlock', (password) => {
    checkPassword(password, 1);
    workspace.unlock(password);
    reminders.refresh();
  });
  handle('workspace:lock', lockWorkspace);
  handle('notes:list', () => workspace.listNotes());
  handle('tasks:list', () => workspace.listTasks());
  handle('tasks:save', (task) => {
    const saved = workspace.saveTask(task);
    reminders.refresh();
    return saved;
  });
  handle('folders:list', () => workspace.listOrganization());
  handle('folders:save', (folder) => workspace.saveFolder(folder));
  handle('folders:move', (move) => workspace.moveFolderItem(move));
  handle('vault:list', () => workspace.listVaultEntries());
  handle('vault:save', (entry) => workspace.saveVaultEntry(entry));
  handle('vault:reveal', (request) => readSecretFromRequest(workspace, request));
  handle('vault:copy', (request) => {
    copySecretTemporarily(readSecretFromRequest(workspace, request));
    return true;
  });
  handle('notes:save', (note) => {
    if (!note || typeof note.id !== 'string' || note.id.length > 36 ||
        typeof note.title !== 'string' || !note.title.trim() || note.title.length > 300 ||
        typeof note.body !== 'string' || note.body.length > 200000) {
      throw new Error('Invalid note.');
    }
    return workspace.saveNote(note);
  });
}

if (require('electron-squirrel-startup') || (!verifyStorage && !app.requestSingleInstanceLock())) {
  app.quit();
} else {
  app.whenReady().then(async () => {
    if (verifyStorage) {
      require('./storage-smoke.cjs').verifyEncryptedStorage();
      app.exit(0);
      return;
    }

    protocol.handle('tinipigan', serveRenderer);
    session.defaultSession.setPermissionRequestHandler((_contents, _permission, allow) => allow(false));
    if (process.platform === 'win32') app.setAppUserModelId('com.squirrel.tinipigan_desktop.Tinipigan');

    const workspace = createWorkspace(app.getPath('userData'));
    const reminders = createReminderScheduler(workspace, showTaskNotification);
    const lockWorkspace = () => {
      clearCopiedSecret();
      reminders.stop();
      workspace.lock();
    };
    connectWorkspace(workspace, reminders, lockWorkspace);
    connectBackup(workspace, reminders);
    powerMonitor.on('resume', reminders.refresh);
    window = new BrowserWindow({
      width: 1000,
      height: 700,
      minWidth: 700,
      minHeight: 460,
      title: 'Tinipigan',
      autoHideMenuBar: true,
      webPreferences: { preload: join(__dirname, 'preload.cjs'), sandbox: true, contextIsolation: true },
    });
    window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    window.webContents.on('will-navigate', (event) => event.preventDefault());
    window.webContents.on('did-start-navigation', (details) => {
      if (details.isMainFrame && !details.isSameDocument) lockWorkspace();
    });
    window.webContents.on('render-process-gone', lockWorkspace);
    window.on('closed', lockWorkspace);
    app.on('second-instance', () => {
      if (window?.isMinimized()) window.restore();
      window?.focus();
    });
    await window.loadURL(`${origin}/`);
  }).catch((error) => {
    console.error(error);
    app.exit(1);
  });
  app.on('window-all-closed', () => app.quit());
}
