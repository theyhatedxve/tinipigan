import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import { PIN_LENGTH } from '../logic/auth/lockPolicy';
import type { useSetupPasswordForm } from '../logic/auth/useAuthForms';
import { getOnboardingStyles } from '../styles/onboarding.styles';
import { AppIcon } from './AppIcon';
import { PinKeypad } from './PinKeypad';

type Props = { form: ReturnType<typeof useSetupPasswordForm> };

export function SetupPasswordFields({ form }: Props) {
  const { palette, isDark, preferences } = usePreferences();
  const styles = useMemo(
    () => getOnboardingStyles(palette, isDark, preferences.largeText),
    [palette, isDark, preferences.largeText],
  );
  const [phase, setPhase] = useState<'enter' | 'confirm'>(
    form.password.length === PIN_LENGTH ? 'confirm' : 'enter'
  );

  const isConfirm = phase === 'confirm';
  const activeValue = isConfirm ? form.confirmPassword : form.password;
  const pinMatches =
    form.password.length === PIN_LENGTH && form.confirmPassword === form.password;
  const mismatch =
    isConfirm &&
    form.confirmPassword.length === PIN_LENGTH &&
    form.confirmPassword !== form.password;

  function handlePinChange(next: string) {
    if (!isConfirm) {
      form.setPassword(next);
      if (next.length === PIN_LENGTH) {
        form.setConfirmPassword('');
        setPhase('confirm');
      }
      return;
    }
    form.setConfirmPassword(next);
  }

  function resetToEnter() {
    form.setPassword('');
    form.setConfirmPassword('');
    setPhase('enter');
  }

  return (
    <View style={local.wrap}>
      <View style={local.headerRow}>
        <Text style={styles.label}>
          {isConfirm ? 'Confirm 6-digit PIN' : 'Enter 6-digit PIN'}
        </Text>
        {isConfirm ? (
          <Pressable accessibilityRole="button" onPress={resetToEnter} hitSlop={8}>
            <Text style={[local.changeLink, { color: palette.primary }]}>Change PIN</Text>
          </Pressable>
        ) : (
          <Text style={[local.counter, { color: palette.muted }]}>
            {form.password.length}/{PIN_LENGTH}
          </Text>
        )}
      </View>

      {pinMatches ? (
        <View style={[local.statusPill, { backgroundColor: `${palette.success}1F` }]}>
          <AppIcon name="check-circle" size={14} color={palette.success} />
          <Text style={[local.statusText, { color: palette.success }]}>PIN confirmed</Text>
        </View>
      ) : null}

      <PinKeypad
        value={activeValue}
        onChange={handlePinChange}
        disabled={form.isLoading}
        hasError={Boolean(mismatch || form.passwordError || form.confirmError)}
      />

      {mismatch ? (
        <Text accessibilityRole="alert" style={styles.fieldError}>
          PINs don’t match. Re-enter your 6-digit PIN.
        </Text>
      ) : form.passwordError || form.confirmError ? (
        <Text accessibilityRole="alert" style={styles.fieldError}>
          {form.passwordError ?? form.confirmError}
        </Text>
      ) : null}

      {form.biometricAvailable ? (
        <View style={styles.settingRow}>
          <View style={[local.bioIcon, { backgroundColor: palette.primaryLight }]}>
            <AppIcon name="shield-check" size={18} color={palette.primary} />
          </View>
          <View style={styles.settingTextCol}>
            <Text style={styles.settingTitle}>Biometric unlock</Text>
            <Text style={styles.settingHint}>Use fingerprint or face alongside your PIN.</Text>
          </View>
          <Pressable
            accessibilityRole="switch"
            accessibilityLabel="Quick unlock with biometrics"
            accessibilityState={{ checked: form.enableBio, disabled: form.isLoading }}
            disabled={form.isLoading}
            hitSlop={6}
            onPress={() => form.setEnableBio(!form.enableBio)}
            style={[styles.switchTrack, form.enableBio && styles.switchTrackOn]}
          >
            <View style={[styles.switchKnob, form.enableBio && styles.switchKnobOn]} />
          </Pressable>
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: form.isLoading || !pinMatches }}
        disabled={form.isLoading || !pinMatches}
        onPress={form.continueToQuestion}
        style={({ pressed }) => [
          styles.primaryBtn,
          pressed && styles.primaryBtnPressed,
          (form.isLoading || !pinMatches) && styles.primaryBtnDisabled,
        ]}
      >
        <Text style={styles.primaryBtnText}>Continue to recovery</Text>
        <AppIcon name="chevron-right" size={18} color="#FFFFFF" />
      </Pressable>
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
  bioIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
});
