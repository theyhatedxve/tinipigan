import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '../components/AppIcon';
import { LoadingDialog } from '../components/LoadingDialog';
import { OnboardingShell } from '../components/OnboardingShell';
import { PinKeypad } from '../components/PinKeypad';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { PIN_LENGTH } from '../logic/auth/lockPolicy';
import { triggerHaptic } from '../logic/utils/haptics';
import { getOnboardingStyles } from '../styles/onboarding.styles';

/**
 * Shown once to existing users after unlocking with their legacy password
 * (or biometrics) so they can switch to a 6-digit PIN without clearing any data.
 */
export function PinMigrationScreen() {
  const { completePinUpgrade } = useAuth();
  const { palette, isDark, preferences } = usePreferences();
  const styles = useMemo(
    () => getOnboardingStyles(palette, isDark, preferences.largeText),
    [palette, isDark, preferences.largeText],
  );

  const [phase, setPhase] = useState<'enter' | 'confirm'>('enter');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isConfirm = phase === 'confirm';
  const activeValue = isConfirm ? confirmPin : pin;
  const matches = pin.length === PIN_LENGTH && confirmPin === pin;
  const mismatch =
    isConfirm && confirmPin.length === PIN_LENGTH && confirmPin !== pin;

  function handlePinChange(next: string) {
    setError(null);
    if (!isConfirm) {
      setPin(next);
      if (next.length === PIN_LENGTH) {
        setConfirmPin('');
        setPhase('confirm');
      }
      return;
    }
    setConfirmPin(next);
  }

  function resetPin() {
    setPin('');
    setConfirmPin('');
    setError(null);
    setPhase('enter');
  }

  async function handleSavePin() {
    if (saving || !matches) return;
    setSaving(true);
    setError(null);
    const res = await completePinUpgrade(pin);
    setSaving(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    triggerHaptic('success');
  }

  return (
    <View style={StyleSheet.absoluteFill}>
      <OnboardingShell
        stepText="Security Update"
        title="Create your 6-digit PIN"
        subtitle="Tinipigan now uses a 6-digit PIN for faster unlocking. None of your existing data will be cleared."
        stageRight={
          <View style={styles.stageIconBadge}>
            <AppIcon name="shield-check" size={26} color="#FFFFFF" />
          </View>
        }
        tip={{
          title: 'Your data stays 100% intact',
          body: 'This only updates how your local encryption key is unlocked—all vault credentials, notes, tasks, medicine, and finances stay right where they are.',
        }}
        errorMessage={error}
        footerText="Re-encrypts your unlock key locally. Zero data loss."
      >
        <View style={local.wrap}>
          <View style={local.headerRow}>
            <Text style={styles.label}>
              {isConfirm ? 'Confirm new 6-digit PIN' : 'Enter new 6-digit PIN'}
            </Text>
            {isConfirm ? (
              <Pressable accessibilityRole="button" onPress={resetPin} hitSlop={8}>
                <Text style={[local.changeLink, { color: palette.primary }]}>Change PIN</Text>
              </Pressable>
            ) : (
              <Text style={[local.counter, { color: palette.muted }]}>
                {pin.length}/{PIN_LENGTH}
              </Text>
            )}
          </View>

          {matches ? (
            <View style={[local.statusPill, { backgroundColor: `${palette.success}1F` }]}>
              <AppIcon name="check-circle" size={14} color={palette.success} />
              <Text style={[local.statusText, { color: palette.success }]}>PIN confirmed</Text>
            </View>
          ) : null}

          <PinKeypad
            value={activeValue}
            onChange={handlePinChange}
            disabled={saving}
            hasError={Boolean(mismatch || error)}
          />

          {mismatch ? (
            <Text accessibilityRole="alert" style={styles.fieldError}>
              PINs don’t match. Re-enter your 6-digit PIN.
            </Text>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: saving || !matches }}
            disabled={saving || !matches}
            onPress={() => void handleSavePin()}
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && styles.primaryBtnPressed,
              (saving || !matches) && styles.primaryBtnDisabled,
            ]}
          >
            <Text style={styles.primaryBtnText}>
              {saving ? 'Saving PIN...' : 'Save 6-digit PIN'}
            </Text>
            <AppIcon name="check" size={18} color="#FFFFFF" />
          </Pressable>
        </View>
        <LoadingDialog
        visible={saving}
        title="Saving your new PIN…"
        subtitle="Re-encrypting your vault key without clearing any data."
      />
    </OnboardingShell>
    </View>
  );
}

const local = StyleSheet.create({
  wrap: { gap: 14 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  counter: { fontSize: 12, fontWeight: '700', fontVariant: ['tabular-nums'] },
  changeLink: { fontSize: 12, fontWeight: '700' },
  statusPill: {
    alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999,
  },
  statusText: { fontSize: 12, fontWeight: '700' },
});
