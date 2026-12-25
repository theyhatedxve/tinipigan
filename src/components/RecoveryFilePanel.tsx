import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ClipboardPaste, FileJson2, Lock, Upload } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import { LoadingDialog } from './LoadingDialog';
import {
  decryptRecoveryKeyJson,
  MIN_FILE_PIN_LENGTH,
  pickRecoveryKeyFile,
  validateRecoveryKeyJson,
} from '../logic/auth/recoveryKeyFile';
import { triggerHaptic } from '../logic/utils/haptics';

type Props = {
  disabled?: boolean;
  onPasteKey: (key: string) => void;
  onError: (msg: string | null) => void;
};

export function RecoveryFilePanel({ disabled = false, onPasteKey, onError }: Props) {
  const { palette, isDark } = usePreferences();
  const [fileName, setFileName] = useState<string | null>(null);
  const [rawContent, setRawContent] = useState<string | null>(null);
  const [filePin, setFilePin] = useState('');
  const [revealedKey, setRevealedKey] = useState<string | null>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pastedJson, setPastedJson] = useState('');
  const [busy, setBusy] = useState(false);

  const softBg = isDark ? '#1A1328' : '#F4F0FA';

  async function handleUpload() {
    if (disabled || busy) return;
    setBusy(true);
    onError(null);
    const res = await pickRecoveryKeyFile();
    setBusy(false);
    if (!res.ok) {
      if (!res.error.toLowerCase().includes('cancelled')) onError(res.error);
      return;
    }
    triggerHaptic('light');
    setFileName(res.data.fileName);
    setRawContent(res.data.content);
    setRevealedKey(null);
    setFilePin('');
  }

  async function handleUnlockFile() {
    if (disabled || busy || !rawContent) return;
    setBusy(true);
    onError(null);
    const res = await decryptRecoveryKeyJson(rawContent, filePin);
    setBusy(false);
    if (!res.ok) {
      onError(res.error);
      return;
    }
    triggerHaptic('success');
    setRevealedKey(res.data);
  }

  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        disabled={disabled || busy}
        onPress={() => void handleUpload()}
        style={({ pressed }) => [
          styles.uploadBtn,
          { backgroundColor: softBg, borderColor: rawContent ? palette.primary : palette.border },
          (pressed || busy) && styles.pressed,
        ]}
      >
        <Upload size={16} color={palette.primary} strokeWidth={2.2} />
        <Text style={[styles.uploadText, { color: palette.primary }]}>
          {fileName ? `Loaded: ${fileName}` : 'Upload Recovery Key .json'}
        </Text>
      </Pressable>

      {!rawContent && !revealedKey ? (
        <Pressable accessibilityRole="button" onPress={() => setPasteOpen((v) => !v)} style={styles.pasteLink}>
          <Text style={[styles.pasteLinkText, { color: palette.muted }]}>
            {pasteOpen ? 'Hide JSON input' : 'Or paste encrypted JSON instead'}
          </Text>
        </Pressable>
      ) : null}

      {pasteOpen && !rawContent && !revealedKey ? (
        <View style={[styles.unlockCard, { backgroundColor: softBg, borderColor: palette.border }]}>
          <TextInput
            accessibilityLabel="Paste encrypted recovery JSON"
            autoCapitalize="none"
            autoCorrect={false}
            multiline
            onChangeText={setPastedJson}
            placeholder='{"format":"tinipigan-recovery-key-v2", ...}'
            placeholderTextColor={palette.muted}
            style={[styles.jsonInput, { backgroundColor: palette.surface, color: palette.text, borderColor: palette.border }]}
            value={pastedJson}
          />
          <Pressable
            accessibilityRole="button"
            disabled={disabled || !pastedJson.trim()}
            onPress={() => {
              const check = validateRecoveryKeyJson(pastedJson);
              if (!check.ok) { onError(check.error); return; }
              onError(null);
              setFileName('Pasted JSON');
              setRawContent(pastedJson);
              setPasteOpen(false);
            }}
            style={({ pressed }) => [styles.unlockBtn, { backgroundColor: palette.primary }, pressed && styles.pressed]}
          >
            <Text style={styles.unlockText}>Load JSON</Text>
          </Pressable>
        </View>
      ) : null}

      {rawContent && !revealedKey ? (
        <View style={[styles.unlockCard, { backgroundColor: softBg, borderColor: palette.border }]}>
          <View style={styles.revealHeader}>
            <Lock size={13} color={palette.primary} strokeWidth={2.3} />
            <Text style={[styles.revealLabel, { color: palette.primary }]}>
              ENTER RECOVERY FILE PIN
            </Text>
          </View>
          <View style={styles.unlockRow}>
            <TextInput
              accessibilityLabel="Recovery file PIN"
              editable={!disabled && !busy}
              keyboardType="number-pad"
              maxLength={12}
              onChangeText={(v) => { onError(null); setFilePin(v.replace(/\D/g, '')); }}
              placeholder="PIN set when saving file"
              placeholderTextColor={palette.muted}
              secureTextEntry
              style={[styles.pinInput, { backgroundColor: palette.surface, color: palette.text, borderColor: palette.border }]}
              value={filePin}
            />
            <Pressable
              accessibilityRole="button"
              disabled={disabled || busy || filePin.length < MIN_FILE_PIN_LENGTH}
              onPress={() => void handleUnlockFile()}
              style={({ pressed }) => [
                styles.unlockBtn,
                { backgroundColor: palette.primary },
                (pressed || busy || filePin.length < MIN_FILE_PIN_LENGTH) && styles.pressed,
              ]}
            >
              <Text style={styles.unlockText}>{busy ? '…' : 'Unlock'}</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {revealedKey ? (
        <View style={[styles.revealBox, { backgroundColor: palette.primaryLight, borderColor: `${palette.primary}44` }]}>
          <View style={styles.revealHeader}>
            <FileJson2 size={14} color={palette.primary} strokeWidth={2.2} />
            <Text style={[styles.revealLabel, { color: palette.primary }]}>
              DECRYPTED RECOVERY KEY
            </Text>
          </View>
          <Text selectable style={[styles.revealCode, { color: palette.text }]}>
            {revealedKey}
          </Text>
          <Pressable
            accessibilityRole="button"
            disabled={disabled}
            onPress={() => { triggerHaptic('light'); onPasteKey(revealedKey); }}
            style={({ pressed }) => [
              styles.pasteBtn,
              { backgroundColor: palette.surface, borderColor: palette.border },
              pressed && styles.pressed,
            ]}
          >
            <ClipboardPaste size={14} color={palette.primary} strokeWidth={2.2} />
            <Text style={[styles.pasteText, { color: palette.primary }]}>
              Paste into Recovery Code
            </Text>
          </Pressable>
        </View>
      ) : null}
      <LoadingDialog
        visible={busy && Boolean(rawContent) && !revealedKey}
        title="Decrypting Recovery Key…"
        subtitle="Checking your file PIN."
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  uploadBtn: {
    minHeight: 48, borderRadius: 14, borderWidth: 1.4, borderStyle: 'dashed',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingHorizontal: 14,
  },
  uploadText: { fontSize: 13, fontWeight: '700', flexShrink: 1 },
  unlockCard: { borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, padding: 12, gap: 8 },
  unlockRow: { flexDirection: 'row', gap: 8 },
  pinInput: {
    flex: 1, minHeight: 44, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12, fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'],
  },
  unlockBtn: { minHeight: 44, paddingHorizontal: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  unlockText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  revealBox: { borderRadius: 14, borderWidth: 1, padding: 12, alignItems: 'center', gap: 8 },
  revealHeader: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  revealLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 0.9 },
  revealCode: { fontSize: 16, fontWeight: '800', letterSpacing: 1.2, fontVariant: ['tabular-nums'], textAlign: 'center' },
  pasteBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  pasteText: { fontSize: 12, fontWeight: '700' },
  pasteLink: { alignSelf: 'center', paddingVertical: 2 },
  pasteLinkText: { fontSize: 12, fontWeight: '600' },
  jsonInput: {
    minHeight: 74, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth,
    padding: 10, fontSize: 12, textAlignVertical: 'top',
  },
  pressed: { opacity: 0.74 },
});
