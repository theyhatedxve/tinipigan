import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { DesktopAuthCard } from '../components/DesktopAuthCard';
import { DesktopBackupPanel } from '../components/DesktopBackupPanel';
import { DesktopButton as Button } from '../components/DesktopButton';
import {
  blankFolder, DesktopFoldersPanel, emptyOrganization, type FolderItem, type FolderMove,
} from '../components/DesktopFoldersPanel';
import { blankNote, DesktopNotesPanel, type DesktopNote } from '../components/DesktopNotesPanel';
import { blankTask, DesktopTasksPanel, type DesktopTask } from '../components/DesktopTasksPanel';
import {
  blankVaultDraft, DesktopVaultPanel, toVaultDraft,
  type DesktopVaultDraft, type DesktopVaultEntry,
} from '../components/DesktopVaultPanel';
import { getDesktopBridge, type DesktopBridge, type WorkspaceStatus } from '../logic/desktop/desktopBridge';

const logo = require('../../assets/analytics-ribbon-icon.png');
const sections = [
  { id: 'notes', label: 'Notes' }, { id: 'tasks', label: 'Tasks' },
  { id: 'folders', label: 'Folders' }, { id: 'vault', label: 'Vault' },
] as const;
type SectionId = (typeof sections)[number]['id'];

export function DesktopWorkspaceScreen() {
  const { section } = useLocalSearchParams<{ section?: SectionId }>();
  const activeSection: SectionId = section === 'tasks' || section === 'folders' || section === 'vault' ? section : 'notes';
  const desktop = getDesktopBridge();
  const [status, setStatus] = useState<WorkspaceStatus>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [notes, setNotes] = useState<DesktopNote[]>([]);
  const [draft, setDraft] = useState(blankNote);
  const [tasks, setTasks] = useState<DesktopTask[]>([]);
  const [taskDraft, setTaskDraft] = useState(blankTask);
  const [organization, setOrganization] = useState(emptyOrganization);
  const [folderDraft, setFolderDraft] = useState(blankFolder);
  const [vaultEntries, setVaultEntries] = useState<DesktopVaultEntry[]>([]);
  const [vaultDraft, setVaultDraft] = useState<DesktopVaultDraft>(blankVaultDraft);
  const [backupOpen, setBackupOpen] = useState(false);
  const original = notes.find((note) => note.id === draft.id) ?? blankNote;
  const originalTask = tasks.find((task) => task.id === taskDraft.id) ?? blankTask;
  const originalFolder = organization.folders.find((folder) => folder.id === folderDraft.id) ?? blankFolder;
  const originalVault = vaultEntries.find((entry) => entry.id === vaultDraft.id);
  const originalVaultDraft = originalVault ? toVaultDraft(originalVault) : blankVaultDraft;
  const noteDirty = draft.title !== original.title || draft.body !== original.body;
  const taskDirty = taskDraft.title !== originalTask.title || taskDraft.dueDate !== originalTask.dueDate ||
    taskDraft.reminderAt !== originalTask.reminderAt;
  const folderDirty = folderDraft.name !== originalFolder.name;
  const vaultDirty = vaultDraft.title !== originalVaultDraft.title ||
    vaultDraft.username !== originalVaultDraft.username ||
    vaultDraft.notes !== originalVaultDraft.notes || vaultDraft.secret !== '';
  const dirty = noteDirty || taskDirty || folderDirty || vaultDirty;

  useEffect(() => {
    if (!desktop) return;
    desktop.status().then(setStatus).catch(() => setError('Tinipigan could not open its local workspace.'));
  }, [desktop]);

  async function refreshWorkspace(bridge: DesktopBridge) {
    const [savedNotes, savedTasks, savedOrganization, savedVault] = await Promise.all([
      bridge.listNotes(), bridge.listTasks(), bridge.listOrganization(), bridge.listVaultEntries(),
    ]);
    setNotes(savedNotes);
    setTasks(savedTasks);
    setOrganization(savedOrganization);
    setVaultEntries(savedVault);
  }

  async function authenticate() {
    if (!desktop || busy) return;
    if (status === 'setup' && (password.length < 8 || password !== confirmation)) {
      setError('Enter matching passwords with at least 8 characters.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      if (status === 'setup') await desktop.setup(password);
      else await desktop.unlock(password);
      await refreshWorkspace(desktop);
      setStatus('unlocked');
    } catch {
      await desktop.lock().catch(() => {});
      setStatus(await desktop.status().catch(() => status));
      setError(status === 'setup' ? 'Could not set up Tinipigan.' : 'Could not unlock Tinipigan. Check your password.');
    } finally {
      setPassword('');
      setConfirmation('');
      setBusy(false);
    }
  }

  async function saveTask(task: DesktopTask) {
    if (!desktop || busy || !task.title.trim()) return;
    setBusy(true);
    setError('');
    try {
      const saved = await desktop.saveTask(task);
      setTasks((previous) => [saved, ...previous.filter((item) => item.id !== saved.id)]);
      setTaskDraft(saved);
    } catch {
      setError('Could not save this task. Check its title, due date, and reminder.');
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (!desktop || busy || !draft.title.trim()) return;
    setBusy(true);
    setError('');
    try {
      const saved = await desktop.saveNote(draft);
      setNotes((previous) => [saved, ...previous.filter((note) => note.id !== saved.id)]);
      setDraft(saved);
    } catch {
      setError('Could not save this note. Your draft is still here.');
    } finally {
      setBusy(false);
    }
  }

  async function saveFolder() {
    if (!desktop || busy || !folderDraft.name.trim()) return;
    setBusy(true);
    setError('');
    try {
      const saved = await desktop.saveFolder(folderDraft);
      setOrganization((current) => {
        const folders = [saved, ...current.folders.filter(({ id }) => id !== saved.id)];
        folders.sort((left, right) => left.name.localeCompare(right.name));
        return { ...current, folders };
      });
      setFolderDraft(saved);
    } catch {
      setError('Could not save this folder.');
    } finally {
      setBusy(false);
    }
  }

  async function saveVaultEntry() {
    if (!desktop || busy || !vaultDraft.title.trim()) return;
    setBusy(true);
    setError('');
    try {
      const secret = vaultDraft.id && !vaultDraft.secret ? null : vaultDraft.secret;
      const saved = await desktop.saveVaultEntry({ ...vaultDraft, secret });
      setVaultEntries((previous) => [saved, ...previous.filter((entry) => entry.id !== saved.id)]);
      setVaultDraft(toVaultDraft(saved));
    } catch {
      setError('Could not save this Vault entry. Check its title and secret.');
    } finally {
      setBusy(false);
    }
  }

  async function moveItem({ itemId, type, folderId }: FolderMove) {
    if (!desktop || busy) return;
    setBusy(true);
    setError('');
    try {
      await desktop.moveFolderItem({ itemId, type, folderId });
      setOrganization((current) => {
        const memberships = current.memberships.filter((item) => item.type !== type || item.itemId !== itemId);
        if (folderId !== null) memberships.push({ itemId, type, folderId });
        return { ...current, memberships };
      });
    } catch {
      setError('Could not move this item.');
    } finally {
      setBusy(false);
    }
  }

  function openFolderItem({ type, itemId }: FolderItem) {
    if (type === 'note') {
      const note = notes.find(({ id }) => id === itemId);
      if (!note) return;
      setDraft(note);
      router.setParams({ section: 'notes' });
    } else {
      const task = tasks.find(({ id }) => id === itemId);
      if (!task) return;
      setTaskDraft(task);
      router.setParams({ section: 'tasks' });
    }
  }

  async function lock() {
    if (!desktop || busy) return;
    setBusy(true);
    try {
      await desktop.lock();
      setNotes([]);
      setDraft(blankNote);
      setTasks([]);
      setTaskDraft(blankTask);
      setOrganization(emptyOrganization);
      setFolderDraft(blankFolder);
      setVaultEntries([]);
      setVaultDraft(blankVaultDraft);
      setError('');
      setStatus('locked');
    } catch {
      setError('Could not lock the workspace. Close Tinipigan to end this session.');
    } finally {
      setBusy(false);
    }
  }

  async function restoreBackup(backupPassword: string) {
    if (!desktop) return null;
    const count = await desktop.restoreBackup(backupPassword);
    if (count !== null) {
      try {
        await refreshWorkspace(desktop);
      } catch {
        setError('The backup was restored. Reopen Tinipigan to refresh the workspace.');
      }
    }
    return count;
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Image source={logo} style={styles.logo} />
        <Text accessibilityRole="header" style={styles.brand}>Tinipigan</Text>
        {status === 'unlocked' && <>
          {sections.map(({ id, label }) => (
            <Button key={id} title={label} disabled={busy || dirty || activeSection === id}
              onPress={() => router.setParams({ section: id })} />
          ))}
          <Button title="Backup & Restore" disabled={busy || dirty} onPress={() => setBackupOpen(true)} />
          <Button title="Lock" disabled={busy || dirty} onPress={lock} />
        </>}
      </View>
      {error !== '' && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      {!desktop && <Text style={styles.message}>Open this workspace from the Tinipigan desktop app.</Text>}
      {desktop && !status && !error && <Text style={styles.message}>Opening Tinipigan…</Text>}
      {(status === 'setup' || status === 'locked') && (
        <DesktopAuthCard mode={status} password={password} confirmation={confirmation} busy={busy}
          onPasswordChange={setPassword} onConfirmationChange={setConfirmation} onSubmit={authenticate} />
      )}
      {status === 'unlocked' && activeSection === 'tasks' && (
        <DesktopTasksPanel tasks={tasks} draft={taskDraft} original={originalTask} dirty={taskDirty}
          busy={busy} onChange={setTaskDraft} onSave={saveTask} />
      )}
      {status === 'unlocked' && activeSection === 'notes' && (
        <DesktopNotesPanel notes={notes} draft={draft} original={original} busy={busy} dirty={noteDirty}
          onSave={save} onChange={setDraft} />
      )}
      {status === 'unlocked' && activeSection === 'folders' && (
        <DesktopFoldersPanel organization={organization} draft={folderDraft} original={originalFolder}
          notes={notes} tasks={tasks} busy={busy} dirty={folderDirty} onChange={setFolderDraft}
          onSave={saveFolder} onMove={moveItem} onOpen={openFolderItem} />
      )}
      {status === 'unlocked' && desktop && activeSection === 'vault' && (
        <DesktopVaultPanel entries={vaultEntries} draft={vaultDraft} original={originalVaultDraft}
          busy={busy} dirty={vaultDirty} onChange={setVaultDraft} onSave={saveVaultEntry}
          onRevealSecret={(id, masterPassword) => desktop.revealVaultSecret({ id, password: masterPassword })}
          onCopySecret={(id, masterPassword) => desktop.copyVaultSecret({ id, password: masterPassword })} />
      )}
      {status === 'unlocked' && desktop && backupOpen && (
        <DesktopBackupPanel
          canRestore={notes.length === 0 && tasks.length === 0 &&
            organization.folders.length === 0 && vaultEntries.length === 0}
          exportBackup={desktop.exportBackup}
          restoreBackup={restoreBackup} onClose={() => setBackupOpen(false)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f5f1fb' },
  header: { paddingHorizontal: 24, paddingVertical: 14, backgroundColor: '#2b0d4f',
    flexDirection: 'row', alignItems: 'center', gap: 12 },
  logo: { width: 34, height: 34, borderRadius: 9, backgroundColor: '#fff' },
  brand: { flex: 1, color: '#fff', fontSize: 20, fontWeight: '700' },
  message: { padding: 24, color: '#4d425e' },
  error: { backgroundColor: '#fbe3eb', color: '#812242', paddingHorizontal: 24, paddingVertical: 10 },
});
