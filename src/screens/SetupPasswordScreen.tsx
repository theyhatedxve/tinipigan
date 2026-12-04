import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { usePreferences } from '../context/PreferencesContext';
import {
  computeProfileInitials,
  getPasswordStrength,
  useSetupPasswordForm,
} from '../logic/auth/useAuthForms';
import { getSetupAuthStyles } from '../styles/auth.styles';

const AVATAR_SWATCHES = [
  '#7525D8',
  '#2563EB',
  '#0891B2',
  '#16A34A',
  '#D97706',
  '#DB2777',
] as const;

const STRENGTH_COLORS = ['', '#DC2626', '#D97706', '#2563EB', '#16A34A'];

export function SetupPasswordScreen() {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getSetupAuthStyles(palette, isDark, preferences.largeText);
  const form = useSetupPasswordForm();

  const isProfileStep = form.step === 'profile';
  const initials = computeProfileInitials(form.displayName);
  const strength = getPasswordStrength(form.password);
  const strengthColor = STRENGTH_COLORS[strength.score] || palette.muted;

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Step Progress Header */}
          <View style={styles.stepHeader}>
            {!isProfileStep ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back to profile setup"
                disabled={form.isLoading}
                onPress={() => form.setStep('profile')}
                style={styles.stepBackBtn}
              >
                <AppIcon name="arrow-left" size={18} color={palette.text} />
              </Pressable>
            ) : null}

            <View style={styles.stepTrackRow}>
              <View style={[styles.stepSegment, styles.stepSegmentActive]} />
              <View
                style={[
                  styles.stepSegment,
                  !isProfileStep && styles.stepSegmentActive,
                ]}
              />
            </View>

            <Text style={styles.stepBadge}>
              {isProfileStep ? 'Step 1 of 2' : 'Step 2 of 2'}
            </Text>
          </View>

          {/* Brand Hero Card */}
          <View style={styles.heroCard}>
            <View style={styles.heroWaveOuter} />
            <View style={styles.heroWaveInner} />

            <View style={styles.heroTextColumn}>
              <View style={styles.heroProfileChip}>
                <AppIcon name="shield-check" size={12} color="#FFFFFF" />
                <Text style={styles.heroProfileChipText}>
                  {isProfileStep ? 'LOCAL PROFILE' : 'DEVICE ENCRYPTION'}
                </Text>
              </View>
              <Text accessibilityRole="header" style={styles.heroTitle}>
                {isProfileStep
                  ? form.displayName.trim()
                    ? `Hi, ${form.displayName.trim()}.`
                    : 'Welcome to\nTinipigan'
                  : 'Lock your\nspace'}
              </Text>
              <Text style={styles.heroSubtitle}>
                {isProfileStep
                  ? 'Everything stays private and encrypted on this device.'
                  : `Protecting ${form.displayName.trim()}'s vault, notes, tasks & budget.`}
              </Text>
            </View>

            <View
              style={[
                styles.heroAvatarRing,
                { backgroundColor: form.avatarColor },
              ]}
            >
              {form.avatarUri ? (
                <Image
                  source={{ uri: form.avatarUri }}
                  style={styles.heroIconImage}
                  resizeMode="cover"
                />
              ) : (
                <Text style={styles.heroAvatarText}>{initials}</Text>
              )}
            </View>
          </View>

          {form.errorMessage ? (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorBannerText}>{form.errorMessage}</Text>
            </View>
          ) : null}

          {/* STEP 1: PROFILE SETUP */}
          {isProfileStep ? (
            <View style={styles.formCard}>
              <View>
                <Text accessibilityRole="header" style={styles.sectionHeading}>
                  Set up your profile
                </Text>
                <Text style={styles.sectionSubtitle}>
                  Shown in your dashboard greeting and sidebar.
                </Text>
              </View>

              <View>
                <Text style={styles.label}>Display name</Text>
                <TextInput
                  accessibilityLabel="Display name"
                  autoCapitalize="words"
                  onChangeText={form.setDisplayName}
                  onSubmitEditing={form.handleContinueToPassword}
                  placeholder="What should we call you?"
                  placeholderTextColor={palette.muted}
                  returnKeyType="next"
                  maxLength={40}
                  style={[
                    styles.input,
                    form.nameError ? styles.inputError : null,
                  ]}
                  value={form.displayName}
                />
                {form.nameError ? (
                  <Text accessibilityRole="alert" style={styles.fieldErrorText}>
                    {form.nameError}
                  </Text>
                ) : null}
              </View>

              <View style={{ gap: 10 }}>
                <Text style={styles.label}>Profile picture (optional)</Text>
                <View style={styles.photoBtnRow}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => void form.handlePickPhoto()}
                    style={({ pressed }) => [
                      styles.secondaryChipBtn,
                      pressed && styles.primaryButtonPressed,
                    ]}
                  >
                    <AppIcon name="pencil" size={14} color={palette.primary} />
                    <Text style={styles.secondaryChipText}>Choose photo</Text>
                  </Pressable>
                  {form.avatarUri ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={form.clearAvatarUri}
                      style={styles.secondaryChipBtn}
                    >
                      <AppIcon name="trash" size={14} color={palette.danger} />
                      <Text
                        style={[
                          styles.secondaryChipText,
                          { color: palette.danger },
                        ]}
                      >
                        Remove
                      </Text>
                    </Pressable>
                  ) : null}
                </View>

                <View style={styles.swatchRow}>
                  {AVATAR_SWATCHES.map((hex) => {
                    const selected = !form.avatarUri && form.avatarColor === hex;
                    return (
                      <Pressable
                        key={hex}
                        accessibilityRole="button"
                        onPress={() => {
                          form.clearAvatarUri();
                          form.setAvatarColor(hex);
                        }}
                        style={[
                          styles.swatch,
                          { backgroundColor: hex },
                          selected && styles.swatchSelected,
                        ]}
                      >
                        {selected ? (
                          <AppIcon name="check" size={15} color="#FFFFFF" />
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={form.handleContinueToPassword}
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.primaryButtonPressed,
                ]}
              >
                <Text style={styles.primaryButtonLabel}>
                  Continue to password →
                </Text>
              </Pressable>
            </View>
          ) : (
            /* STEP 2: CREATE MASTER PASSWORD */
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
                    onSubmitEditing={() => void form.handleSubmit()}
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
                onPress={() => void form.handleSubmit()}
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.primaryButtonPressed,
                  form.isLoading && styles.primaryButtonDisabled,
                ]}
              >
                <Text style={styles.primaryButtonLabel}>
                  {form.isLoading
                    ? 'Encrypting space…'
                    : 'Create encrypted space'}
                </Text>
              </Pressable>
            </View>
          )}

          <View style={styles.footerNotice}>
            <View style={styles.footerLockIcon} accessible={false}>
              <AppIcon name="lock" color={palette.muted} size={15} />
            </View>
            <Text style={styles.footerNoticeText}>
              {isProfileStep
                ? 'Your profile is stored locally and never leaves this device.'
                : 'Keep your password somewhere safe. There’s no cloud reset.'}
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
