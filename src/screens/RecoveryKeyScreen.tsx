import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Pressable, Share, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { Check, Download, KeyRound, RefreshCw, Share2, ShieldCheck } from 'lucide-react-native';

import { AppIcon } from '../components/AppIcon';
import { LoadingDialog } from '../components/LoadingDialog';
import { OnboardingShell } from '../components/OnboardingShell';
import { PinKeypad } from '../components/PinKeypad';
import { RecoveryFilePanel } from '../components/RecoveryFilePanel';
import { usePreferences } from '../context/PreferencesContext';
import { PIN_LENGTH } from '../logic/auth/lockPolicy';
import {
  completePinResetWithVerifiedKey,
  formatRecoveryKeyInput,
  generateRecoveryKey,
  verifyRecoveryKeyForReset,
  type VerifiedRecoveryToken,
} from '../logic/auth/passwordRecovery';
import { MIN_FILE_PIN_LENGTH, saveRecoveryKeyJsonFile } from '../logic/auth/recoveryKeyFile';
import { cancelPrewarmedSetup, prewarmSetup } from '../logic/auth/setupPrewarm';
import { triggerHaptic } from '../logic/utils/haptics';
import { getOnboardingStyles } from '../styles/onboarding.styles';

type Props = {
  setup?: (recoveryKey: string) => Promise<void>;
  setupPassword?: string;
  onBack: (message?: string) => void;
  busy?: boolean;
  setupError?: string | null;
};

export function RecoveryKeyScreen({
  setup, setupPassword, onBack, busy = false, setupError = null,
}: Props) {
  const { palette, isDark, preferences } = usePreferences();
  const styles = useMemo(
    () => getOnboardingStyles(palette, isDark, preferences.largeText),
    [palette, isDark, preferences.largeText],
  );
  const isSetup = Boolean(setup);

  const [generatedKey, setGeneratedKey] = useState('');
  const [savedConfirmed, setSavedConfirmed] = useState(false);
  const [fileStatus, setFileStatus] = useState<string | null>(null);
  const [showFilePin, setShowFilePin] = useState(false);
  const [filePin, setFilePin] = useState('');
  const [savingFile, setSavingFile] = useState(false);

  const [resetStep, setResetStep] = useState<'key' | 'pin'>('key');
  const [inputKey, setInputKey] = useState('');
  const [verifiedToken, setVerifiedToken] = useState<VerifiedRecoveryToken | null>(null);
  const [pinPhase, setPinPhase] = useState<'enter' | 'confirm'>('enter');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSetup) return;
    let active = true;
    void generateRecoveryKey().then((code) => { if (active) setGeneratedKey(code); });
    if (setupPassword) prewarmSetup(setupPassword);
    return () => { active = false; };
  }, [isSetup, setupPassword]);

  async function handleRegenerate() {
    triggerHaptic('light');
    setSavedConfirmed(false);
    setFileStatus(null);
    setGeneratedKey(await generateRecoveryKey());
  }

  async function handleSaveJson() {
    if (!generatedKey || savingFile) return;
    if (!showFilePin) {
      setShowFilePin(true);
      setFileStatus(null);
      return;
    }
    triggerHaptic('light');
    setFileStatus(null);
    setError(null);
    setSavingFile(true);
    const res = await saveRecoveryKeyJsonFile(generatedKey, filePin);
    setSavingFile(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setFileStatus(`Saved ${res.data.fileName}`);
    setShowFilePin(false);
    setFilePin('');
    setSavedConfirmed(true);
  }

  async function handleShareKey() {
    if (!generatedKey) return;
    triggerHaptic('light');
    await Share.share({
      title: 'Tinipigan Recovery Key',
      message: `Tinipigan Recovery Key (keep offline & private):\n${generatedKey}`,
    }).catch(() => {});
  }

  async function handleFinishSetup() {
    if (!setup || !generatedKey || !savedConfirmed || busy || working) return;
    setError(null);
    triggerHaptic('success');
    await setup(generatedKey);
  }

  async function handleVerifyKey() {
    if (working) return;
    setError(null);
    setWorking(true);
    const res = await verifyRecoveryKeyForReset(inputKey);
    setWorking(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    triggerHaptic('success');
    setVerifiedToken(res.data);
    setNewPin('');
    setConfirmPin('');
    setPinPhase('enter');
    setResetStep('pin');
  }

  function handlePinChange(next: string) {
    setError(null);
    if (pinPhase === 'enter') {
      setNewPin(next);
      if (next.length === PIN_LENGTH) {
        setConfirmPin('');
        setPinPhase('confirm');
      }
      return;
    }
    setConfirmPin(next);
  }

  async function handleSaveNewPin() {
    if (working || !verifiedToken) return;
    setError(null);
    setWorking(true);
    const res = await completePinResetWithVerifiedKey(verifiedToken, newPin);
    setWorking(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    triggerHaptic('success');
    onBack('PIN updated. Unlock with your new 6-digit PIN.');
  }

  const disabled = busy || working;
  const activeError = error ?? setupError;
  const keyReady = inputKey.replace(/-/g, '').length === 16;
  const pinMatches = newPin.length === PIN_LENGTH && confirmPin === newPin;
  const pinMismatch = pinPhase === 'confirm' && confirmPin.length === PIN_LENGTH && confirmPin !== newPin;

  const isResetPinStep = !isSetup && resetStep === 'pin';
  const shellTitle = isSetup
    ? 'Save your Recovery Key'
    : isResetPinStep
      ? 'Create a new 6-digit PIN'
      : 'Enter your Recovery Key';
  const shellSubtitle = isSetup
    ? 'This key is the only way to reset a forgotten PIN without losing your local data.'
    : isResetPinStep
      ? 'Recovery Key verified. Choose a new 6-digit PIN to unlock your vault.'
      : 'Verify your saved 16-character Recovery Key first to reset your PIN.';

  return (
    <OnboardingShell
      step={isSetup ? 3 : undefined}
      stepText={isSetup ? '3 of 3' : isResetPinStep ? 'Step 2 of 2' : 'Step 1 of 2'}
      title={shellTitle}
      subtitle={shellSubtitle}
      stageRight={
        <View style={styles.stageIconBadge}>
          {isResetPinStep
            ? <ShieldCheck size={24} color="#FFFFFF" strokeWidth={2.2} />
            : <KeyRound size={24} color="#FFFFFF" strokeWidth={2.2} />}
        </View>
      }
      tip={
        isSetup
          ? { title: 'Keep it offline & safe', body: 'Write this 16-character Recovery Key on paper or store it in a safe place. Tinipigan never sends it to any server.' }
          : isResetPinStep
            ? { title: 'Zero data loss', body: 'Your vault, notes, tasks, medicine, and finances remain untouched—only your unlock PIN is updated.' }
            : { title: 'Where to find your key', body: 'Use the 16-character key (XXXX-XXXX-XXXX-XXXX) you saved during setup or regenerated in Settings → Security.' }
      }
      errorMessage={activeError}
      onBack={() => {
        if (isSetup) { void cancelPrewarmedSetup(); onBack(); return; }
        if (isResetPinStep) { setResetStep('key'); setError(null); return; }
        onBack();
      }}
      backLabel={isSetup ? 'Back to PIN setup' : isResetPinStep ? 'Back to Recovery Key' : 'Back to unlock'}
      backDisabled={disabled}
      footerText="Works 100% offline. Keep your Recovery Key private."
    >
      {isSetup ? (
        <View style={local.wrap}>
          <View style={[local.keyBox, { backgroundColor: palette.primaryLight, borderColor: `${palette.primary}44` }]}>
            <Text style={[local.keyEyebrow, { color: palette.primary }]}>RECOVERY KEY</Text>
            <Text selectable style={[local.keyCode, { color: palette.text }]}>{generatedKey || 'Generating…'}</Text>
            <View style={local.keyActions}>
              <Pressable accessibilityRole="button" disabled={disabled} onPress={() => void handleSaveJson()}
                style={[local.keyBtn, { backgroundColor: palette.primary, borderColor: palette.primary }]}>
                <Download size={14} color="#FFFFFF" strokeWidth={2.2} />
                <Text style={[local.keyBtnText, { color: '#FFFFFF' }]}>Save .json</Text>
              </Pressable>
              <Pressable accessibilityRole="button" disabled={disabled} onPress={() => void handleShareKey()}
                style={[local.keyBtn, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                <Share2 size={14} color={palette.primary} strokeWidth={2.2} />
                <Text style={[local.keyBtnText, { color: palette.primary }]}>Share</Text>
              </Pressable>
              <Pressable accessibilityRole="button" disabled={disabled} onPress={() => void handleRegenerate()}
                style={[local.keyBtn, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                <RefreshCw size={14} color={palette.muted} strokeWidth={2.2} />
                <Text style={[local.keyBtnText, { color: palette.muted }]}>New</Text>
              </Pressable>
            </View>
            {showFilePin ? (
              <View style={local.filePinRow}>
                <TextInput
                  accessibilityLabel="Recovery file PIN"
                  editable={!disabled && !savingFile}
                  keyboardType="number-pad"
                  maxLength={12}
                  onChangeText={(v) => { setError(null); setFilePin(v.replace(/\D/g, '')); }}
                  placeholder={`Set file PIN (min ${MIN_FILE_PIN_LENGTH} digits)`}
                  placeholderTextColor={palette.muted}
                  secureTextEntry
                  style={[local.filePinInput, { backgroundColor: palette.surface, color: palette.text, borderColor: palette.border }]}
                  value={filePin}
                />
                <Pressable accessibilityRole="button" disabled={disabled || savingFile || filePin.length < MIN_FILE_PIN_LENGTH}
                  onPress={() => void handleSaveJson()}
                  style={[local.keyBtn, { backgroundColor: palette.primary, borderColor: palette.primary }]}>
                  <Text style={[local.keyBtnText, { color: '#FFFFFF' }]}>{savingFile ? '…' : 'Encrypt'}</Text>
                </Pressable>
              </View>
            ) : null}
            {fileStatus ? <Text style={[local.keyEyebrow, { color: palette.success }]}>{fileStatus}</Text> : null}
          </View>

          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: savedConfirmed }} disabled={disabled}
            onPress={() => { triggerHaptic('selection'); setSavedConfirmed((v) => !v); }}
            style={[local.checkRow, { backgroundColor: isDark ? '#1A1328' : '#F6F2FC', borderColor: palette.border }]}>
            <View style={[local.checkBox, { borderColor: palette.primary, backgroundColor: savedConfirmed ? palette.primary : 'transparent' }]}>
              {savedConfirmed ? <Check size={13} color="#FFFFFF" strokeWidth={3} /> : null}
            </View>
            <Text style={[local.checkText, { color: palette.text }]}>I have saved my Recovery Key somewhere safe.</Text>
          </Pressable>

          <Pressable accessibilityRole="button" disabled={disabled || !savedConfirmed || !generatedKey} onPress={() => void handleFinishSetup()}
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.primaryBtnPressed, (disabled || !savedConfirmed || !generatedKey) && styles.primaryBtnDisabled]}>
            <Text style={styles.primaryBtnText}>{disabled ? 'Securing your vault…' : 'Finish & Open Vault'}</Text>
            {disabled ? <ActivityIndicator color="#FFFFFF" /> : <AppIcon name="check" size={18} color="#FFFFFF" />}
          </Pressable>
        </View>
      ) : !isResetPinStep ? (
        <View style={local.wrap}>
          <RecoveryFilePanel
            disabled={disabled}
            onError={setError}
            onPasteKey={(key) => { setError(null); setInputKey(formatRecoveryKeyInput(key)); }}
          />
          <View style={styles.fieldBlock}>
            <View style={local.pinHeader}>
              <Text style={styles.label}>Recovery Key</Text>
              <Text style={[local.counter, { color: palette.muted }]}>{inputKey.replace(/-/g, '').length}/16</Text>
            </View>
            <TextInput
              accessibilityLabel="Recovery Key"
              autoCapitalize="characters"
              autoCorrect={false}
              editable={!disabled}
              maxLength={19}
              onChangeText={(v) => { setError(null); setInputKey(formatRecoveryKeyInput(v)); }}
              onSubmitEditing={() => { if (keyReady) void handleVerifyKey(); }}
              placeholder="XXXX-XXXX-XXXX-XXXX"
              placeholderTextColor={palette.muted}
              returnKeyType="next"
              style={[styles.input, local.keyInput]}
              value={inputKey}
            />
          </View>

          <Pressable accessibilityRole="button" disabled={disabled || !keyReady} onPress={() => void handleVerifyKey()}
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.primaryBtnPressed, (disabled || !keyReady) && styles.primaryBtnDisabled]}>
            <Text style={styles.primaryBtnText}>{working ? 'Verifying key…' : 'Verify & Continue'}</Text>
            {working ? <ActivityIndicator color="#FFFFFF" /> : <AppIcon name="chevron-right" size={18} color="#FFFFFF" />}
          </Pressable>
        </View>
      ) : (
        <View style={local.wrap}>
          <View style={[local.verifiedPill, { backgroundColor: `${palette.success}1F` }]}>
            <AppIcon name="check-circle" size={14} color={palette.success} />
            <Text style={[local.verifiedText, { color: palette.success }]}>Recovery Key verified</Text>
          </View>

          <View style={local.pinHeader}>
            <Text style={styles.label}>{pinPhase === 'confirm' ? 'Confirm new 6-digit PIN' : 'Enter new 6-digit PIN'}</Text>
            {pinPhase === 'confirm' ? (
              <Pressable accessibilityRole="button" onPress={() => { setNewPin(''); setConfirmPin(''); setPinPhase('enter'); }}>
                <Text style={[local.changeLink, { color: palette.primary }]}>Change PIN</Text>
              </Pressable>
            ) : null}
          </View>

          <PinKeypad value={pinPhase === 'confirm' ? confirmPin : newPin} onChange={handlePinChange} disabled={disabled} hasError={Boolean(pinMismatch)} />

          {pinMismatch ? <Text accessibilityRole="alert" style={styles.fieldError}>PINs don’t match. Re-enter your new 6-digit PIN.</Text> : null}

          <Pressable accessibilityRole="button" disabled={disabled || !pinMatches} onPress={() => void handleSaveNewPin()}
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.primaryBtnPressed, (disabled || !pinMatches) && styles.primaryBtnDisabled]}>
            <Text style={styles.primaryBtnText}>{working ? 'Saving new PIN…' : 'Save New 6-Digit PIN'}</Text>
            {working ? <ActivityIndicator color="#FFFFFF" /> : <AppIcon name="check" size={18} color="#FFFFFF" />}
          </Pressable>
        </View>
      )}
      <LoadingDialog
        visible={savingFile || (isSetup && disabled) || (!isSetup && working)}
        title={
          savingFile
            ? 'Encrypting Recovery Key…'
            : isSetup
              ? 'Securing your vault…'
              : isResetPinStep
                ? 'Updating your PIN…'
                : 'Verifying Recovery Key…'
        }
        subtitle="Please wait a moment."
      />
    </OnboardingShell>
  );
}

const local = StyleSheet.create({
  wrap: { gap: 14 },
  keyBox: { borderRadius: 18, borderWidth: 1, padding: 16, alignItems: 'center', gap: 10 },
  keyEyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.1 },
  keyCode: { fontSize: 20, fontWeight: '800', letterSpacing: 1.2, fontVariant: ['tabular-nums'], textAlign: 'center' },
  keyActions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  keyBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  keyBtnText: { fontSize: 12, fontWeight: '700' },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth },
  checkBox: { width: 20, height: 20, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  checkText: { flex: 1, fontSize: 13, fontWeight: '600', lineHeight: 18 },
  keyInput: { letterSpacing: 1.4, fontWeight: '800', textAlign: 'center', fontSize: 17 },
  pinHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  counter: { fontSize: 11, fontWeight: '700', fontVariant: ['tabular-nums'] },
  changeLink: { fontSize: 12, fontWeight: '700' },
  verifiedPill: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  verifiedText: { fontSize: 12, fontWeight: '700' },
  filePinRow: { flexDirection: 'row', gap: 8, width: '100%', marginTop: 4 },
  filePinInput: { flex: 1, minHeight: 40, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 11, fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
