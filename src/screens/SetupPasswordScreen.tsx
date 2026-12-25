import { useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Camera, Check, ImagePlus, Moon, Sun, Trash2 } from 'lucide-react-native';

import { AppIcon } from '../components/AppIcon';
import { OnboardingShell } from '../components/OnboardingShell';
import { SetupPasswordFields } from '../components/SetupPasswordFields';
import { usePreferences } from '../context/PreferencesContext';
import { computeProfileInitials, useSetupPasswordForm } from '../logic/auth/useAuthForms';
import { triggerHaptic } from '../logic/utils/haptics';
import { getOnboardingStyles } from '../styles/onboarding.styles';
import { ACCENT_PRESETS } from '../styles/theme';
import { SecurityQuestionScreen } from './SecurityQuestionScreen';

const AVATAR_SWATCHES = ['#7525D8', '#2563EB', '#0891B2', '#16A34A', '#D97706', '#DB2777'] as const;

export function SetupPasswordScreen() {
  const { palette, isDark, preferences, setThemeMode, updatePreferences } = usePreferences();
  const styles = useMemo(
    () => getOnboardingStyles(palette, isDark, preferences.largeText),
    [palette, isDark, preferences.largeText],
  );
  const form = useSetupPasswordForm();

  if (form.step === 'question') {
    return (
      <SecurityQuestionScreen
        setup={form.handleSubmit}
        setupPassword={form.password}
        onBack={() => form.setStep('password')}
        busy={form.isLoading}
        setupError={form.errorMessage}
      />
    );
  }

  const isProfileStep = form.step === 'profile';
  const trimmedName = form.displayName.trim();
  const initials = computeProfileInitials(form.displayName);

  const stageRight = isProfileStep ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Choose profile photo"
      onPress={() => void form.handlePickPhoto()}
      style={({ pressed }) => [local.avatarTrigger, pressed && { opacity: 0.8 }]}
    >
      <View style={[styles.avatarRing, { backgroundColor: form.avatarColor }]}>
        {form.avatarUri ? (
          <Image source={{ uri: form.avatarUri }} style={styles.avatarImage} resizeMode="cover" />
        ) : (
          <Text style={styles.avatarInitials}>{initials}</Text>
        )}
      </View>
      <View style={local.cameraBadge}>
        <Camera size={13} color="#170B28" strokeWidth={2.4} />
      </View>
    </Pressable>
  ) : (
    <View style={styles.stageIconBadge}>
      <AppIcon name="lock" size={26} color="#FFFFFF" />
    </View>
  );

  return (
    <OnboardingShell
      step={isProfileStep ? 1 : 2}
      title={isProfileStep ? (trimmedName ? `Hi, ${trimmedName}` : 'Set up your profile') : 'Secure your vault'}
      subtitle={
        isProfileStep
          ? 'Personalize your local identity. Everything stays private on this device.'
          : 'Create a master password to encrypt your vault, notes, tasks, and budget.'
      }
      stageRight={stageRight}
      tip={
        isProfileStep
          ? {
              title: 'Quick tip',
              body: 'Use your first name or nickname—it stays private on this device and you can change your photo or color anytime in Settings.',
            }
          : {
              title: 'Strong & memorable tip',
              body: 'Try combining 3 random words with a number (like "mango-river-42"). Easy to remember, hard to guess, and never leaves your phone.',
            }
      }
      errorMessage={form.errorMessage}
      onBack={isProfileStep ? undefined : () => form.setStep('profile')}
      backLabel="Back to profile setup"
      backDisabled={form.isLoading}
      footerText={
        isProfileStep
          ? 'Stored locally on this device. No account or cloud sync.'
          : 'Save your password safely. There is no cloud reset.'
      }
    >
      {isProfileStep ? (
        <>
          <View style={styles.fieldBlock}>
            <View style={local.labelRow}>
              <Text style={styles.label}>Display name</Text>
              <Text style={[local.charCount, { color: palette.muted }]}>{form.displayName.length}/40</Text>
            </View>
            <TextInput
              accessibilityLabel="Display name"
              autoCapitalize="words"
              onChangeText={form.setDisplayName}
              onSubmitEditing={form.handleContinueToPassword}
              placeholder="What should we call you?"
              placeholderTextColor={palette.muted}
              returnKeyType="next"
              maxLength={40}
              style={[styles.input, form.nameError && styles.inputError]}
              value={form.displayName}
            />
            {form.nameError ? (
              <Text accessibilityRole="alert" style={styles.fieldError}>{form.nameError}</Text>
            ) : (
              <Text style={styles.helperText}>Shown in your dashboard greeting and sidebar.</Text>
            )}
          </View>

          <View style={styles.fieldBlock}>
            <View style={local.labelRow}>
              <Text style={styles.label}>Avatar style</Text>
              <Text style={[local.optionalHint, { color: palette.muted }]}>Optional</Text>
            </View>

            <View style={local.swatchRow}>
              {AVATAR_SWATCHES.map((hex) => {
                const selected = !form.avatarUri && form.avatarColor === hex;
                return (
                  <Pressable
                    key={hex}
                    accessibilityRole="button"
                    accessibilityLabel={`Select avatar color ${hex}`}
                    accessibilityState={{ selected }}
                    hitSlop={4}
                    onPress={() => { form.clearAvatarUri(); form.setAvatarColor(hex); }}
                    style={[local.swatchRing, { borderColor: selected ? hex : 'transparent' }]}
                  >
                    <View style={[local.swatch, { backgroundColor: hex }]}>
                      {selected ? <Check size={15} color="#FFFFFF" strokeWidth={2.8} /> : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <View style={local.photoRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() => void form.handlePickPhoto()}
                style={({ pressed }) => [styles.chipBtn, pressed && styles.primaryBtnPressed]}
              >
                <ImagePlus size={14} color={palette.primary} strokeWidth={2.2} />
                <Text style={styles.chipText}>{form.avatarUri ? 'Change photo' : 'Upload photo'}</Text>
              </Pressable>

              {form.avatarUri ? (
                <Pressable accessibilityRole="button" onPress={form.clearAvatarUri} style={styles.chipBtn}>
                  <Trash2 size={14} color={palette.danger} strokeWidth={2.2} />
                  <Text style={[styles.chipText, { color: palette.danger }]}>Remove</Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          <View style={styles.fieldBlock}>
            <View style={local.labelRow}>
              <Text style={styles.label}>App theme</Text>
              <Text style={[local.optionalHint, { color: palette.muted }]}>Live preview</Text>
            </View>

            <View
              style={[
                local.themeTrack,
                { backgroundColor: isDark ? '#140E21' : '#F4F0FA', borderColor: palette.border },
              ]}
            >
              {(['light', 'dark'] as const).map((mode) => {
                const active = preferences.themeMode === mode;
                const Icon = mode === 'light' ? Sun : Moon;
                return (
                  <Pressable
                    key={mode}
                    accessibilityRole="button"
                    accessibilityLabel={`${mode === 'light' ? 'Light' : 'Dark'} theme`}
                    accessibilityState={{ selected: active }}
                    onPress={() => {
                      triggerHaptic('selection');
                      void setThemeMode(mode);
                    }}
                    style={[
                      local.themeBtn,
                      active && { backgroundColor: palette.primary },
                    ]}
                  >
                    <Icon size={15} color={active ? palette.primaryText : palette.muted} strokeWidth={2.2} />
                    <Text
                      style={[
                        local.themeBtnText,
                        { color: active ? palette.primaryText : palette.text },
                      ]}
                    >
                      {mode === 'light' ? 'Light' : 'Dark'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={local.accentRow}>
              {ACCENT_PRESETS.map((preset) => {
                const active = preferences.accentColor === preset.id;
                const hex = isDark ? preset.darkPrimary : preset.lightPrimary;
                return (
                  <Pressable
                    key={preset.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${preset.label} accent color`}
                    accessibilityState={{ selected: active }}
                    onPress={() => {
                      triggerHaptic('selection');
                      void updatePreferences({ accentColor: preset.id });
                    }}
                    style={local.accentItem}
                  >
                    <View style={[local.accentRing, { borderColor: active ? hex : 'transparent' }]}>
                      <View style={[local.accentDot, { backgroundColor: hex }]}>
                        {active ? <Check size={13} color="#FFFFFF" strokeWidth={2.8} /> : null}
                      </View>
                    </View>
                    <Text
                      style={[
                        local.accentLabel,
                        { color: active ? palette.text : palette.muted },
                        active && local.accentLabelActive,
                      ]}
                      numberOfLines={1}
                    >
                      {preset.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={form.handleContinueToPassword}
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.primaryBtnPressed]}
          >
            <Text style={styles.primaryBtnText}>Continue to password</Text>
            <AppIcon name="chevron-right" size={18} color="#FFFFFF" />
          </Pressable>
        </>
      ) : (
        <SetupPasswordFields form={form} />
      )}
    </OnboardingShell>
  );
}

const local = StyleSheet.create({
  avatarTrigger: { position: 'relative' },
  cameraBadge: {
    position: 'absolute', right: -2, bottom: -2, width: 26, height: 26, borderRadius: 13,
    backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center',
  },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  charCount: { fontSize: 11, fontWeight: '600', fontVariant: ['tabular-nums'] },
  optionalHint: { fontSize: 11, fontWeight: '600' },
  swatchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  swatchRing: { padding: 3, borderRadius: 22, borderWidth: 2 },
  swatch: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  themeTrack: {
    flexDirection: 'row', borderRadius: 13, padding: 4, gap: 4,
    borderWidth: StyleSheet.hairlineWidth,
  },
  themeBtn: {
    flex: 1, minHeight: 40, borderRadius: 10,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7,
  },
  themeBtnText: { fontSize: 13, fontWeight: '700' },
  accentRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  accentItem: { flex: 1, alignItems: 'center', gap: 4 },
  accentRing: { padding: 2.5, borderRadius: 18, borderWidth: 2 },
  accentDot: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  accentLabel: { fontSize: 10, fontWeight: '600' },
  accentLabelActive: { fontWeight: '800' },
});
