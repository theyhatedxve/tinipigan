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
import { SetupPasswordFields } from '../components/SetupPasswordFields';
import { usePreferences } from '../context/PreferencesContext';
import {
  computeProfileInitials,
  useSetupPasswordForm,
} from '../logic/auth/useAuthForms';
import { getSetupAuthStyles } from '../styles/auth.styles';

import { SecurityQuestionScreen } from './SecurityQuestionScreen';

const AVATAR_SWATCHES = [
  '#7525D8',
  '#2563EB',
  '#0891B2',
  '#16A34A',
  '#D97706',
  '#DB2777',
] as const;

export function SetupPasswordScreen() {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getSetupAuthStyles(palette, isDark, preferences.largeText);
  const form = useSetupPasswordForm();

  const isProfileStep = form.step === 'profile';
  const initials = computeProfileInitials(form.displayName);

  if (form.step === 'question') {
    return (
      <SecurityQuestionScreen
        setup={form.handleSubmit}
        onBack={() => form.setStep('password')}
        busy={form.isLoading}
        setupError={form.errorMessage}
      />
    );
  }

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
              <View style={styles.stepSegment} />
            </View>

            <Text style={styles.stepBadge}>
              {isProfileStep ? 'Step 1 of 3' : 'Step 2 of 3'}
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
            <SetupPasswordFields form={form} />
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
