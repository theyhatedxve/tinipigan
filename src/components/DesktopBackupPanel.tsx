import { useState } from 'react';
import { Modal, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ExportBackupRequest } from '../logic/desktop/desktopBridge';
import { DesktopButton } from './DesktopButton';

type ExportAction = (request: ExportBackupRequest) => Promise<number | null>;
type RestoreAction = (password: string) => Promise<number | null>;

export function DesktopBackupPanel({ canRestore, exportBackup, restoreBackup, onClose }: {
  canRestore: boolean;
  exportBackup: ExportAction;
  restoreBackup: RestoreAction;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<'export' | 'restore'>('export');
  const [masterPassword, setMasterPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const isExporting = mode === 'export';

  function selectMode(nextMode: typeof mode) {
    setMode(nextMode);
    setMasterPassword('');
    setPassword('');
    setConfirmation('');
    setMessage('');
  }

  function close() {
    if (!busy) onClose();
  }

  async function submit() {
    if (busy || (!isExporting && !canRestore)) return;
    if (isExporting && !masterPassword) {
      setMessage('Enter your master password to export Vault entries and workspace data.');
      return;
    }
    if (password.length < 8 || (isExporting && password !== confirmation)) {
      setMessage(isExporting ? 'Enter matching backup passwords with at least 8 characters.' : 'Enter the backup password.');
      return;
    }

    setBusy(true);
    setMessage('');
    try {
      const count = await (isExporting
        ? exportBackup({ backupPassword: password, masterPassword })
        : restoreBackup(password));
      if (count !== null) {
        const noun = count === 1 ? 'item' : 'items';
        setMessage(isExporting ? `Exported ${count} ${noun}.` : `Restored ${count} ${noun}.`);
      }
    } catch (err) {
      const text = err instanceof Error ? err.message : '';
      if (isExporting && text.includes('Incorrect master password')) {
        setMessage('Incorrect master password.');
      } else {
        setMessage(isExporting
          ? 'Could not export the backup. Choose a writable location and use the .tinipigan-backup extension.'
          : 'Could not restore the backup. Check the file and its password.');
      }
    } finally {
      setMasterPassword('');
      setPassword('');
      setConfirmation('');
      setBusy(false);
    }
  }

  return (
    <Modal transparent animationType="fade" onRequestClose={close}>
      <View style={styles.backdrop}>
        <View style={styles.panel} accessibilityViewIsModal>
          <Text accessibilityRole="header" style={styles.heading}>Backup &amp; Restore</Text>
          <View style={styles.actions}>
            <DesktopButton title="Export" disabled={busy || isExporting} onPress={() => selectMode('export')} />
            <DesktopButton title="Restore" disabled={busy || !isExporting} onPress={() => selectMode('restore')} />
          </View>
          <Text style={styles.text}>{isExporting
            ? 'Keep this backup password. You will need it to restore your workspace.'
            : 'Restore a desktop backup into an empty workspace.'}</Text>
          {(isExporting || canRestore) ? <>
            {isExporting && <>
              <Text style={styles.text}>Master password</Text>
              <TextInput accessibilityLabel="Master password" autoFocus secureTextEntry value={masterPassword}
                onChangeText={setMasterPassword} editable={!busy} maxLength={256} style={styles.input} />
            </>}
            <Text style={styles.text}>Backup password</Text>
            <TextInput accessibilityLabel="Backup password" autoFocus={!isExporting} secureTextEntry value={password}
              onChangeText={setPassword} editable={!busy} maxLength={256} style={styles.input} />
            {isExporting && <>
              <Text style={styles.text}>Confirm backup password</Text>
              <TextInput accessibilityLabel="Confirm backup password" secureTextEntry value={confirmation}
                onChangeText={setConfirmation} editable={!busy} maxLength={256} style={styles.input} />
            </>}
          </> : <Text style={styles.text}>This workspace already has saved items.</Text>}
          {message !== '' && <Text accessibilityRole="alert" style={styles.text}>{message}</Text>}
          <View style={styles.actions}>
            {(isExporting || canRestore) && <DesktopButton
              title={isExporting ? 'Save backup' : 'Choose backup file'}
              disabled={busy || !password || (isExporting && !masterPassword)} onPress={submit} />}
            <DesktopButton title="Close" disabled={busy} onPress={close} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#21132e99', alignItems: 'center', justifyContent: 'center' },
  panel: { width: '90%', maxWidth: 460, padding: 24, gap: 12, backgroundColor: '#fff', borderRadius: 16 },
  heading: { color: '#2b0d4f', fontSize: 22, fontWeight: '700' },
  text: { color: '#4d425e', fontSize: 14 },
  actions: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  input: { borderWidth: 1, borderColor: '#cfc2de', borderRadius: 8, color: '#261735', minHeight: 42, padding: 10 },
});
