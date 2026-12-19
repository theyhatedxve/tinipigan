import { Pressable, Text, TextInput, View } from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import { getPasswordStrength, type useSetupPasswordForm } from '../logic/auth/useAuthForms';
import { getSetupAuthStyles } from '../styles/auth.styles';
import { AppIcon } from './AppIcon';

const STRENGTH_COLORS = ['', '#DC2626', '#D97706', '#2563EB', '#16A34A'];

type Props = { form: ReturnType<typeof useSetupPasswordForm> };

export function SetupPasswordFields({ form }: Props) {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getSetupAuthStyles(palette, isDark, preferences.largeText);
  const strength = getPasswordStrength(form.password);
  const strengthColor = STRENGTH_COLORS[strength.score] || palette.muted;

  return (
    <View style={styles.formCard}>
      <View>
        <Text accessibilityRole="header" style={styles.sectionHeading}>
          Create master password
        </Text>
        <Text style={styles.sectionSubtitle}>
          This encrypts your local database. You&apos;ll use it to
          unlock Tinipigan.
        </Text>
      </View>

      <View>
        <Text style={styles.label}>Master password</Text>
        <View
          style={[
            styles.passwordInputWrap,
            form.passwordError ? styles.inputError : null,
          ]}
        >
          <TextInput
            accessibilityLabel="Master password"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!form.isLoading}
            onChangeText={form.setPassword}
            placeholder="At least 8 characters"
            placeholderTextColor={palette.muted}
            secureTextEntry={!form.showPassword}
            style={styles.passwordInputInner}
            value={form.password}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              form.showPassword ? 'Hide password' : 'Show password'
            }
            onPress={form.toggleShowPassword}
            style={styles.eyeToggleBtn}
          >
            <AppIcon
              name={form.showPassword ? 'eye-off' : 'eye'}
              size={18}
              color={palette.muted}
            />
          </Pressable>
        </View>

        <View style={styles.strengthBarsRow}>
          {[1, 2, 3, 4].map((bar) => (
            <View
              key={bar}
              style={[
                styles.strengthBar,
                strength.score >= bar && {
                  backgroundColor: strengthColor,
                },
              ]}
            />
          ))}
          <Text
            style={[styles.strengthLabelText, { color: strengthColor }]}
          >
            {strength.label}
          </Text>
        </View>

        {form.passwordError ? (
          <Text accessibilityRole="alert" style={styles.fieldErrorText}>
            {form.passwordError}
          </Text>
        ) : null}
      </View>

      <View>
        <Text style={styles.label}>Confirm password</Text>
        <View
          style={[
            styles.passwordInputWrap,
            form.confirmError ? styles.inputError : null,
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
            style={styles.passwordInputInner}
            value={form.confirmPassword}
          />
        </View>
        {form.confirmError ? (
          <Text accessibilityRole="alert" style={styles.fieldErrorText}>
            {form.confirmError}
          </Text>
        ) : null}
      </View>

      {form.biometricAvailable ? (
        <View style={styles.quickUnlockCard}>
          <View style={styles.quickUnlockTextWrap}>
            <Text style={styles.quickUnlockTitle}>Quick unlock</Text>
            <Text style={styles.quickUnlockHint}>
              Use biometrics on this device. Optional.
            </Text>
          </View>
          <Pressable
            accessibilityRole="switch"
            accessibilityLabel="Quick unlock with biometrics"
            accessibilityState={{
              checked: form.enableBio,
              disabled: form.isLoading,
            }}
            disabled={form.isLoading}
            onPress={() => form.setEnableBio(!form.enableBio)}
            style={[
              styles.pillSwitchTrack,
              form.enableBio && styles.pillSwitchTrackOn,
            ]}
          >
            <View
              style={[
                styles.pillSwitchKnob,
                form.enableBio && styles.pillSwitchKnobOn,
              ]}
            />
          </Pressable>
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: form.isLoading }}
        disabled={form.isLoading}
        onPress={form.continueToQuestion}
        style={({ pressed }) => [
          styles.primaryButton,
          pressed && styles.primaryButtonPressed,
          form.isLoading && styles.primaryButtonDisabled,
        ]}
      >
        <Text style={styles.primaryButtonLabel}>
          Continue to security questions
        </Text>
      </Pressable>
    </View>
  );
}
