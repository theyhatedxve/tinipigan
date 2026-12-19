import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { DesktopVaultEntry, DesktopVaultSaveInput } from '../logic/desktop/desktopBridge';
import { DesktopButton } from './DesktopButton';

export type { DesktopVaultEntry, DesktopVaultSaveInput };
export type DesktopVaultDraft = DesktopVaultEntry & { secret: string };

const REVEAL_TIMEOUT_MS = 30_000;

export const blankVaultDraft: DesktopVaultDraft = {
  id: '', title: '', username: '', secret: '', notes: '',
};

export function toVaultDraft(entry: DesktopVaultEntry): DesktopVaultDraft {
  return { ...entry, secret: '' };
}

type SecretAction = 'reveal' | 'copy';
type SecretAccessState = {
  entryId: string;
  pendingAction: SecretAction | null;
  revealedSecret: string | null;
  notice: string;
  error: string;
};

const emptySecretState: SecretAccessState = {
  entryId: '', pendingAction: null, revealedSecret: null, notice: '', error: '',
};

export function DesktopVaultPanel({
  entries, draft, original, busy, dirty, onChange, onSave, onRevealSecret, onCopySecret,
}: {
  entries: DesktopVaultEntry[];
  draft: DesktopVaultDraft;
  original: DesktopVaultDraft;
  busy: boolean;
  dirty: boolean;
  onChange: (next: DesktopVaultDraft) => void;
  onSave: () => void;
  onRevealSecret: (id: string, password: string) => Promise<string>;
  onCopySecret: (id: string, password: string) => Promise<boolean>;
}) {
  const [secretState, setSecretState] = useState<SecretAccessState>(emptySecretState);
  const [masterPassword, setMasterPassword] = useState('');
  const [verifying, setVerifying] = useState(false);

  const activeSecret = secretState.entryId === draft.id ? secretState : emptySecretState;
  const isExisting = draft.id !== '';
  const secretValid = isExisting
    ? (draft.secret === '' || draft.secret.trim().length > 0)
    : draft.secret.trim().length > 0;
  const canSave = !busy && !verifying && dirty && draft.title.trim().length > 0 && secretValid;

  useEffect(() => {
    if (secretState.revealedSecret === null) return;
    const timer = setTimeout(() => setSecretState(emptySecretState), REVEAL_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [secretState.entryId, secretState.revealedSecret]);

  function selectDraft(next: DesktopVaultDraft) {
    if (next.id !== draft.id) {
      setSecretState(emptySecretState);
      setMasterPassword('');
    }
    onChange(next);
  }

  function handleSave() {
    setSecretState(emptySecretState);
    setMasterPassword('');
    onSave();
  }

  function startSecretAction(action: SecretAction) {
    setSecretState({ entryId: draft.id, pendingAction: action, revealedSecret: null, notice: '', error: '' });
    setMasterPassword('');
  }

  function cancelSecretAction() {
    if (verifying) return;
    setSecretState((current) => (current.entryId === draft.id
      ? { ...current, pendingAction: null, error: '' } : emptySecretState));
    setMasterPassword('');
  }

  async function confirmSecretAction() {
    const action = activeSecret.pendingAction;
    if (!action || !draft.id || !masterPassword || verifying) return;
    const targetId = draft.id;
    setVerifying(true);
    setSecretState({ entryId: targetId, pendingAction: action, revealedSecret: null, notice: '', error: '' });
    try {
      if (action === 'reveal') {
        const secret = await onRevealSecret(targetId, masterPassword);
        setSecretState({ entryId: targetId, pendingAction: null, revealedSecret: secret, notice: '', error: '' });
      } else {
        await onCopySecret(targetId, masterPassword);
        setSecretState({
          entryId: targetId, pendingAction: null, revealedSecret: null,
          notice: 'Secret copied to clipboard (clears in 30 seconds).', error: '',
        });
      }
    } catch (err) {
      const text = err instanceof Error ? err.message : '';
      const message = text.includes('no longer exists')
        ? 'This Vault entry no longer exists.'
        : text.includes('Unlock Tinipigan')
          ? 'Unlock Tinipigan before accessing this secret.'
          : 'Incorrect master password. Could not access this secret.';
      setSecretState({
        entryId: targetId, pendingAction: action, revealedSecret: null, notice: '', error: message,
      });
    } finally {
      setMasterPassword('');
      setVerifying(false);
    }
  }

  return (
    <View style={styles.workspace}>
      <View style={styles.sidebar}>
        <Text accessibilityRole="header" style={styles.heading}>Vault</Text>
        <DesktopButton title="New entry" disabled={busy || verifying || dirty}
          onPress={() => selectDraft(blankVaultDraft)} />
        <ScrollView keyboardShouldPersistTaps="handled">
          {entries.length === 0 && <Text style={styles.secondary}>No saved Vault entries yet.</Text>}
          {entries.map((entry) => (
            <Pressable key={entry.id} accessibilityRole="button" disabled={busy || verifying || dirty}
              accessibilityState={{ selected: entry.id === draft.id }}
              style={[styles.entry, entry.id === draft.id && styles.selected]}
              onPress={() => selectDraft(toVaultDraft(entry))}>
              <Text numberOfLines={1} style={styles.entryTitle}>{entry.title}</Text>
              {entry.username !== '' && (
                <Text numberOfLines={1} style={styles.secondary}>{entry.username}</Text>
              )}
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <ScrollView style={styles.editorScroll} contentContainerStyle={styles.editor} keyboardShouldPersistTaps="handled">
        <Text style={styles.secondary}>
          Desktop Vault entries stay encrypted in this Windows workspace and separate from your phone.
        </Text>
        <Text style={styles.secondary}>Title</Text>
        <TextInput accessibilityLabel="Vault title" style={styles.input} value={draft.title}
          onChangeText={(title) => onChange({ ...draft, title })} maxLength={120} editable={!busy && !verifying} />
        <Text style={styles.secondary}>Username or email</Text>
        <TextInput accessibilityLabel="Username or email" style={styles.input} value={draft.username}
          onChangeText={(username) => onChange({ ...draft, username })} maxLength={200} editable={!busy && !verifying} />
        <Text style={styles.secondary}>
          {isExisting ? 'New secret (leave blank to keep saved secret)' : 'Secret'}
        </Text>
        <TextInput accessibilityLabel={isExisting ? 'New secret' : 'Secret'} secureTextEntry
          style={styles.input} value={draft.secret}
          onChangeText={(secret) => onChange({ ...draft, secret })} maxLength={2000} editable={!busy && !verifying} />
        <Text style={styles.secondary}>Notes</Text>
        <TextInput accessibilityLabel="Vault notes" style={[styles.input, styles.notes]} multiline
          value={draft.notes} onChangeText={(notes) => onChange({ ...draft, notes })}
          maxLength={2000} editable={!busy && !verifying} />
        <View style={styles.actions}>
          <DesktopButton title="Save entry" disabled={!canSave} onPress={handleSave} />
          <DesktopButton title="Discard changes" disabled={busy || verifying || !dirty}
            onPress={() => onChange(original)} />
        </View>
        {isExisting && (
          <View style={styles.secretCard}>
            <Text accessibilityRole="header" style={styles.subheading}>Saved secret</Text>
            <Text style={styles.secondary}>Enter your master password to reveal or copy this secret.</Text>
            <View style={styles.actions}>
              <DesktopButton title={activeSecret.revealedSecret !== null ? 'Hide secret' : 'Reveal secret'}
                disabled={activeSecret.revealedSecret !== null ? (busy || verifying) : (busy || verifying || dirty)}
                onPress={() => {
                  if (activeSecret.revealedSecret !== null) setSecretState(emptySecretState);
                  else startSecretAction('reveal');
                }} />
              <DesktopButton title="Copy secret" disabled={busy || verifying || dirty}
                onPress={() => startSecretAction('copy')} />
            </View>
            {activeSecret.pendingAction !== null && (
              <View style={styles.promptBox}>
                <Text style={styles.secondary}>
                  Confirm master password to {activeSecret.pendingAction === 'reveal' ? 'reveal' : 'copy'} this secret
                </Text>
                <TextInput accessibilityLabel="Confirm master password" secureTextEntry autoFocus
                  value={masterPassword} onChangeText={setMasterPassword} maxLength={256}
                  editable={!verifying} onSubmitEditing={confirmSecretAction} style={styles.input} />
                <View style={styles.actions}>
                  <DesktopButton
                    title={activeSecret.pendingAction === 'reveal' ? 'Confirm & reveal' : 'Confirm & copy'}
                    disabled={verifying || !masterPassword} onPress={confirmSecretAction} />
                  <DesktopButton title="Cancel" disabled={verifying} onPress={cancelSecretAction} />
                </View>
              </View>
            )}
            {activeSecret.revealedSecret !== null && (
              <View style={styles.revealedBox}>
                <Text style={styles.secondary}>Revealed secret</Text>
                <Text selectable style={styles.secretValue}>{activeSecret.revealedSecret}</Text>
              </View>
            )}
            {activeSecret.notice !== '' && <Text accessibilityRole="alert" style={styles.notice}>{activeSecret.notice}</Text>}
            {activeSecret.error !== '' && <Text accessibilityRole="alert" style={styles.error}>{activeSecret.error}</Text>}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  workspace: { flex: 1, flexDirection: 'row' },
  sidebar: { width: 235, padding: 18, backgroundColor: '#eee6f8', gap: 12 },
  heading: { color: '#2b0d4f', fontSize: 22, fontWeight: '700' },
  subheading: { color: '#2b0d4f', fontSize: 16, fontWeight: '700' },
  secondary: { color: '#4d425e', fontSize: 14 },
  entry: { padding: 10, borderRadius: 7, gap: 2 },
  selected: { backgroundColor: '#dec8f7' },
  entryTitle: { color: '#2b0d4f', fontWeight: '600' },
  editorScroll: { flex: 1 },
  editor: { padding: 20, gap: 10 },
  input: { borderWidth: 1, borderColor: '#cfc2de', borderRadius: 8, color: '#261735',
    minHeight: 42, padding: 10, backgroundColor: '#fff' },
  notes: { minHeight: 88, textAlignVertical: 'top' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  secretCard: { marginTop: 8, padding: 14, borderRadius: 10, backgroundColor: '#eee6f8', gap: 10 },
  promptBox: { gap: 8, paddingTop: 4 },
  revealedBox: { padding: 10, borderRadius: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#cfc2de', gap: 4 },
  secretValue: { color: '#261735', fontFamily: 'monospace', fontSize: 14 },
  notice: { color: '#2b0d4f', fontWeight: '600', fontSize: 14 },
  error: { color: '#812242', fontWeight: '600', fontSize: 14 },
});
