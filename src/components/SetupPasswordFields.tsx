import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import { getPasswordStrength, type useSetupPasswordForm } from '../logic/auth/useAuthForms';
import { getOnboardingStyles } from '../styles/onboarding.styles';
import { AppIcon } from './AppIcon';

const STRENGTH_COLORS = ['', '#DC2626', '#D97706', '#2563EB', '#16A34A'];

type Props = { form: ReturnType<typeof useSetupPasswordForm> };

export function SetupPasswordFields({ form }: Props) {
  const { palette, isDark, preferences } = usePreferences();
  const styles = useMemo(
    () => getOnboardingStyles(palette, isDark, preferences.largeText),
    [palette, isDark, preferences.largeText],
  );

  const strength = getPasswordStrength(form.password);
  const strengthColor = STRENGTH_COLORS[strength.score] || palette.muted;
  const passwordsMatch = form.confirmPassword.length > 0 && form.confirmPassword === form.password;
  const rules = [
    { label: '8+ chars', ok: form.password.length >= 8 },
    { label: 'Upper & lower', ok: /[a-z]/.test(form.password) && /[A-Z]/.test(form.password) },
    { label: 'Number or symbol', ok: /[\d\W]/.test(form.password) },
  ];

  return (
    <>
      <View style={styles.fieldBlock}>
        <View style={local.labelRow}>
          <Text style={styles.label}>Master password</Text>
          {form.password ? (
            <View style={[local.pill, { backgroundColor: `${strengthColor}1F` }]}>
              <Text style={[local.pillText, { color: strengthColor }]}>{strength.label}</Text>
            </View>
          ) : null}
        </View>
        <View style={[styles.passwordWrap, form.passwordError && styles.inputError]}>
          <TextInput
            accessibilityLabel="Master password"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!form.isLoading}
            onChangeText={form.setPassword}
            placeholder="At least 8 characters"
            placeholderTextColor={palette.muted}
            secureTextEntry={!form.showPassword}
            style={styles.passwordInput}
            value={form.password}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={form.showPassword ? 'Hide password' : 'Show password'}
            hitSlop={8}
            onPress={form.toggleShowPassword}
            style={styles.iconBtn}
          >
            <AppIcon name={form.showPassword ? 'eye-off' : 'eye'} size={18} color={palette.muted} />
          </Pressable>
        </View>

        <View style={styles.strengthRow}>
          {[1, 2, 3, 4].map((bar) => (
            <View
              key={bar}
              style={[styles.strengthBar, strength.score >= bar && { backgroundColor: strengthColor }]}
            />
          ))}
        </View>

        <View style={local.rulesRow}>
          {rules.map((rule) => (
            <View
              key={rule.label}
              style={[
                local.ruleChip,
                {
                  backgroundColor: rule.ok
                    ? (isDark ? '#122B1E' : '#E7F7EE')
                    : (isDark ? '#1A1328' : '#F4F0FA'),
                },
              ]}
            >
              <AppIcon
                name={rule.ok ? 'check' : 'lock'}
                size={11}
                color={rule.ok ? palette.success : palette.muted}
              />
              <Text style={[local.ruleText, { color: rule.ok ? palette.success : palette.muted }]}>
                {rule.label}
              </Text>
            </View>
          ))}
        </View>

        {form.passwordError ? (
          <Text accessibilityRole="alert" style={styles.fieldError}>{form.passwordError}</Text>
        ) : null}
      </View>

      <View style={styles.fieldBlock}>
        <View style={local.labelRow}>
          <Text style={styles.label}>Confirm password</Text>
          {passwordsMatch ? (
            <View style={[local.pill, { backgroundColor: `${palette.success}1F` }]}>
              <Text style={[local.pillText, { color: palette.success }]}>Matches</Text>
            </View>
          ) : null}
        </View>
        <View
          style={[
            styles.passwordWrap,
            form.confirmError && styles.inputError,
            passwordsMatch && { borderColor: palette.success },
          ]}
        >
          <TextInput
            accessibilityLabel="Confirm master password"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!form.isLoading}
            onChangeText={form.setConfirmPassword}
            onSubmitEditing={form.continueToQuestion}
            placeholder="Re-enter your password"
            placeholderTextColor={palette.muted}
            returnKeyType="done"
            secureTextEntry={!form.showPassword}
            style={styles.passwordInput}
            value={form.confirmPassword}
          />
          {passwordsMatch ? (
            <View style={styles.iconBtn} accessible={false}>
              <AppIcon name="check-circle" size={18} color={palette.success} />
            </View>
          ) : null}
        </View>
        {form.confirmError ? (
          <Text accessibilityRole="alert" style={styles.fieldError}>{form.confirmError}</Text>
        ) : null}
      </View>

      {form.biometricAvailable ? (
        <View style={styles.settingRow}>
          <View style={[local.bioIcon, { backgroundColor: palette.primaryLight }]}>
            <AppIcon name="shield-check" size={18} color={palette.primary} />
          </View>
          <View style={styles.settingTextCol}>
            <Text style={styles.settingTitle}>Biometric unlock</Text>
            <Text style={styles.settingHint}>Use fingerprint or face to open faster.</Text>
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
        accessibilityState={{ disabled: form.isLoading }}
        disabled={form.isLoading}
        onPress={form.continueToQuestion}
        style={({ pressed }) => [
          styles.primaryBtn,
          pressed && styles.primaryBtnPressed,
          form.isLoading && styles.primaryBtnDisabled,
        ]}
      >
        <Text style={styles.primaryBtnText}>Continue to recovery</Text>
        <AppIcon name="chevron-right" size={18} color="#FFFFFF" />
      </Pressable>
    </>
  );
}

const local = StyleSheet.create({
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  pillText: { fontSize: 11, fontWeight: '700' },
  rulesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  ruleChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  ruleText: { fontSize: 11, fontWeight: '700' },
  bioIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
});
