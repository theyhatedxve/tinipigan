import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { DesktopBackupPanel } from '../components/DesktopBackupPanel';
import { DesktopButton as Button } from '../components/DesktopButton';

type WorkspaceStatus = 'setup' | 'locked' | 'unlocked';
type Note = { id: string; title: string; body: string };
type DesktopBridge = {
  status: () => Promise<WorkspaceStatus>;
  setup: (password: string) => Promise<void>;
  unlock: (password: string) => Promise<void>;
  lock: () => Promise<void>;
  listNotes: () => Promise<Note[]>;
  saveNote: (note: Note) => Promise<Note>;
  exportBackup: (password: string) => Promise<number | null>;
  restoreBackup: (password: string) => Promise<number | null>;
};

const blankNote: Note = { id: '', title: '', body: '' };
const logo = require('../../assets/analytics-ribbon-icon.png');

export function DesktopNotesScreen() {
  const desktop = typeof window === 'undefined' ? undefined :
    (window as Window & { tinipiganDesktop?: DesktopBridge }).tinipiganDesktop;
  const [status, setStatus] = useState<WorkspaceStatus>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [notes, setNotes] = useState<Note[]>([]);
  const [draft, setDraft] = useState(blankNote);
  const [backupOpen, setBackupOpen] = useState(false);
  const original = notes.find((note) => note.id === draft.id) ?? blankNote;
  const dirty = draft.title !== original.title || draft.body !== original.body;

  useEffect(() => {
    if (!desktop) return;
    desktop.status().then(setStatus).catch(() => setError('Tinipigan could not open its local workspace.'));
  }, [desktop]);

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
      const savedNotes = await desktop.listNotes();
      setNotes(savedNotes);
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

  async function lock() {
    if (!desktop || busy) return;
    setBusy(true);
    try {
      await desktop.lock();
      setNotes([]);
      setDraft(blankNote);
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
        setNotes(await desktop.listNotes());
      } catch {
        setError('Notes were restored. Reopen Tinipigan to refresh the list.');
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
          <Button title="Backup & Restore" disabled={busy || dirty} onPress={() => setBackupOpen(true)} />
          <Button title="Lock" disabled={busy || dirty} onPress={lock} />
        </>}
      </View>
      {error !== '' && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      {!desktop && <Text style={styles.message}>Open this workspace from the Tinipigan desktop app.</Text>}
      {desktop && !status && !error && <Text style={styles.message}>Opening Tinipigan…</Text>}
      {(status === 'setup' || status === 'locked') && (
        <View style={styles.authCard}>
          <Text accessibilityRole="header" style={styles.heading}>
            {status === 'setup' ? 'Set up Tinipigan' : 'Unlock Tinipigan'}
          </Text>
          <Text style={styles.secondary}>Master password</Text>
          <TextInput accessibilityLabel="Master password" secureTextEntry value={password}
            editable={!busy} onChangeText={setPassword} maxLength={256}
            onSubmitEditing={status === 'locked' ? authenticate : undefined} style={styles.input} />
          {status === 'setup' && <>
            <Text style={styles.secondary}>Confirm password</Text>
            <TextInput accessibilityLabel="Confirm password" secureTextEntry value={confirmation}
              editable={!busy} onChangeText={setConfirmation} onSubmitEditing={authenticate}
              maxLength={256} style={styles.input} />
          </>}
          <Button title={status === 'setup' ? 'Create workspace' : 'Unlock'}
            disabled={busy || !password} onPress={authenticate} />
        </View>
      )}
      {status === 'unlocked' && (
        <View style={styles.workspace}>
          <View style={styles.sidebar}>
            <Text accessibilityRole="header" style={styles.heading}>Notes</Text>
            <Button title="New note" disabled={busy || dirty} onPress={() => setDraft(blankNote)} />
            <ScrollView keyboardShouldPersistTaps="handled">
              {notes.length === 0 && <Text style={styles.secondary}>No saved notes yet.</Text>}
              {notes.map((note) => (
                <Pressable key={note.id} accessibilityRole="button" disabled={busy || dirty}
                  accessibilityState={{ selected: note.id === draft.id }}
                  style={[styles.note, note.id === draft.id && styles.selected]}
                  onPress={() => setDraft(note)}>
                  <Text numberOfLines={1} style={styles.noteTitle}>{note.title}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
          <View style={styles.editor}>
            <Text style={styles.secondary}>Title</Text>
            <TextInput accessibilityLabel="Title" style={styles.input} value={draft.title}
              onChangeText={(title) => setDraft((note) => ({ ...note, title }))}
              maxLength={300} editable={!busy} />
            <Text style={styles.secondary}>Note</Text>
            <TextInput accessibilityLabel="Note" style={[styles.input, styles.body]} multiline
              value={draft.body} maxLength={200000} editable={!busy}
              onChangeText={(body) => setDraft((note) => ({ ...note, body }))} />
            <View style={styles.actions}>
              <Button title="Save note" disabled={busy || !dirty || !draft.title.trim()} onPress={save} />
              <Button title="Discard changes" disabled={busy || !dirty} onPress={() => setDraft(original)} />
            </View>
          </View>
        </View>
      )}
      {status === 'unlocked' && desktop && backupOpen && (
        <DesktopBackupPanel canRestore={notes.length === 0} exportBackup={desktop.exportBackup}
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
  heading: { color: '#2b0d4f', fontSize: 22, fontWeight: '700' },
  secondary: { color: '#4d425e', fontSize: 14 },
  message: { padding: 24, color: '#4d425e' },
  authCard: { width: '90%', maxWidth: 420, alignSelf: 'center', marginTop: 56,
    padding: 24, borderRadius: 16, backgroundColor: '#fff', gap: 12 },
  input: { borderWidth: 1, borderColor: '#cfc2de', borderRadius: 8, color: '#261735',
    minHeight: 42, padding: 10, backgroundColor: '#fff' },
  error: { backgroundColor: '#fbe3eb', color: '#812242', paddingHorizontal: 24, paddingVertical: 10 },
  workspace: { flex: 1, flexDirection: 'row' },
  sidebar: { width: 235, padding: 18, backgroundColor: '#eee6f8', gap: 12 },
  note: { padding: 10, borderRadius: 7 },
  selected: { backgroundColor: '#dec8f7' },
  noteTitle: { color: '#2b0d4f', fontWeight: '600' },
  editor: { flex: 1, padding: 20, gap: 10 },
  body: { flex: 1, textAlignVertical: 'top' },
  actions: { flexDirection: 'row', gap: 10 },
});
