import { useEffect, useState } from 'react';
import {
  Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Fingerprint } from 'lucide-react-native';

import { AppIcon } from '../components/AppIcon';
import { PinKeypad } from '../components/PinKeypad';
import { usePreferences } from '../context/PreferencesContext';
import { PIN_LENGTH } from '../logic/auth/lockPolicy';
import { readSecurityQuestions } from '../logic/auth/passwordRecovery';
import { needsPinMigration } from '../logic/auth/pinMigration';
import { useUnlockForm } from '../logic/auth/useAuthForms';
import { getSetupAuthStyles } from '../styles/auth.styles';

import { SecurityQuestionScreen } from './SecurityQuestionScreen';

const APP_ICON = require('../../assets/analytics-ribbon-icon.png');

export function UnlockScreen() {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getSetupAuthStyles(palette, isDark, preferences.largeText);
  const [showPassword, setShowPassword] = useState(false);

  const {
    biometricEnabled, password, setPassword, isLoading, errorMessage,
    clearError, handlePasswordUnlock, handleBiometricUnlock,
  } = useUnlockForm();

  type Step = 'checking' | 'setup' | 'resume' | 'unlock' | 'recovery' | 'retry';
  const [step, setStep] = useState<Step>('checking');
  const [isLegacyPassword, setIsLegacyPassword] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (step !== 'checking') return;
    let active = true;
    Promise.all([readSecurityQuestions(), needsPinMigration()])
      .then(([questions, legacy]) => {
        if (!active) return;
        setIsLegacyPassword(legacy);
        setStep(questions.length === 0 ? 'setup' : 'unlock');
      })
      .catch(() => {
        if (active) setStep('retry');
      });
    return () => { active = false; };
  }, [step]);

  function handlePinInput(next: string) {
    setPassword(next);
    if (next.length === PIN_LENGTH) {
      void handlePasswordUnlock(next);
    }
  }

  if (step === 'setup' || step === 'recovery') {
    return (
      <SecurityQuestionScreen
        onBack={(message) => {
          setNotice(message ?? '');
          setStep(step === 'setup' && !message ? 'resume' : 'unlock');
        }}
      />
    );
  }

  const firstName = preferences.displayName.trim().split(/\s+/)[0];

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.keyboardWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.unlockScroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View>
            {/* Deep Purple Atmospheric Brand Stage */}
            <SafeAreaView style={styles.unlockStage} edges={['top']}>
              <View style={styles.unlockOrbitOuter} />
              <View style={styles.unlockOrbitInner} />

              <View style={styles.unlockIconTile}>
                <Image
                  source={APP_ICON}
                  style={styles.heroIconImage}
                  resizeMode="cover"
                  accessibilityIgnoresInvertColors
                />
              </View>

              <View style={[styles.heroProfileChip, { alignSelf: 'center', marginBottom: 2 }]}>
                <AppIcon name="lock" size={11} color="#D8B4FE" />
                <Text style={styles.heroProfileChipText}>TINIPIGAN VAULT</Text>
              </View>

              <Text accessibilityRole="header" style={styles.unlockTitle}>
                {firstName ? `Welcome back, ${firstName}` : 'Welcome back'}
              </Text>
              <Text style={styles.unlockSubtitle}>
                {step === 'resume'
                  ? 'Finish setting up security questions before unlocking.'
                  : step === 'retry'
                    ? 'Could not read your recovery settings.'
                    : step === 'checking'
                      ? 'Checking recovery settings...'
                      : isLegacyPassword
                        ? 'Unlock once with your current password — next you’ll set a new 6-digit PIN without losing any data.'
                        : 'Enter your 6-digit PIN to unlock your private Life OS.'}
              </Text>
            </SafeAreaView>

            {/* Overlapping Elevated Unlock Sheet */}
            <View style={styles.unlockSheetWrap}>
              {notice && !errorMessage ? (
                <Text accessibilityLiveRegion="polite" style={styles.sectionSubtitle}>{notice}</Text>
              ) : null}
              {errorMessage ? (
                <View style={styles.errorBanner} accessibilityRole="alert">
                  <Text style={styles.errorBannerText}>{errorMessage}</Text>
                </View>
              ) : null}

              <View style={styles.unlockFormCard}>
                <View style={styles.unlockProfileBar}>
                  <View style={[styles.unlockAvatar, { backgroundColor: preferences.avatarColor }]}>
                    {preferences.avatarUri ? (
                      <Image source={{ uri: preferences.avatarUri }} style={styles.heroIconImage} resizeMode="cover" />
                    ) : (
                      <Text style={styles.unlockAvatarInitials}>{preferences.avatarInitials}</Text>
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.unlockProfileName} numberOfLines={1}>{preferences.displayName}</Text>
                    <Text style={styles.unlockProfileHint}>Encrypted on this device</Text>
                  </View>
                </View>

                {step !== 'unlock' ? (
                  <Pressable
                    accessibilityRole="button"
                    disabled={step === 'checking'}
                    onPress={() => setStep(step === 'resume' ? 'setup' : 'checking')}
                    style={styles.primaryButton}
                  >
                    <Text style={styles.primaryButtonLabel}>
                      {step === 'resume' ? 'Resume security setup' : step === 'retry' ? 'Try again' : 'Checking...'}
                    </Text>
                  </Pressable>
                ) : isLegacyPassword ? (
                  <>
                    <View>
                      <Text style={styles.label}>Current master password</Text>
                      <View style={styles.passwordInputWrap}>
                        <View style={styles.unlockInputLeading}>
                          <AppIcon name="key-round" size={17} color={palette.muted} />
                        </View>
                        <TextInput
                          accessibilityLabel="Master password"
                          autoCapitalize="none"
                          autoCorrect={false}
                          editable={!isLoading}
                          onChangeText={setPassword}
                          onSubmitEditing={() => void handlePasswordUnlock()}
                          placeholder="Enter your password"
                          placeholderTextColor={palette.muted}
                          returnKeyType="go"
                          secureTextEntry={!showPassword}
                          style={styles.passwordInputInner}
                          value={password}
                        />
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                          onPress={() => setShowPassword((prev) => !prev)}
                          style={styles.eyeToggleBtn}
                        >
                          <AppIcon name={showPassword ? 'eye-off' : 'eye'} size={18} color={palette.muted} />
                        </Pressable>
                      </View>
                    </View>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ disabled: isLoading }}
                      disabled={isLoading}
                      onPress={() => void handlePasswordUnlock()}
                      style={({ pressed }) => [
                        styles.primaryButton,
                        pressed && styles.primaryButtonPressed,
                        isLoading && styles.primaryButtonDisabled,
                      ]}
                    >
                      <Text style={styles.primaryButtonLabel}>
                        {isLoading ? 'Unlocking…' : 'Unlock & Upgrade to PIN'}
                      </Text>
                    </Pressable>

                    <Pressable
                      accessibilityRole="button"
                      disabled={isLoading}
                      style={[styles.secondaryChipBtn, { justifyContent: 'center', minHeight: 48 }]}
                      onPress={() => {
                        setPassword('');
                        setShowPassword(false);
                        clearError();
                        setStep('recovery');
                      }}
                    >
                      <Text style={styles.secondaryChipText}>Forgot password?</Text>
                    </Pressable>

                    {biometricEnabled ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ disabled: isLoading }}
                        disabled={isLoading}
                        onPress={() => void handleBiometricUnlock()}
                        style={({ pressed }) => [
                          styles.secondaryChipBtn,
                          { justifyContent: 'center', minHeight: 48 },
                          pressed && styles.primaryButtonPressed,
                        ]}
                      >
                        <Fingerprint size={17} color={palette.primary} strokeWidth={2.1} />
                        <Text style={[styles.secondaryChipText, { color: palette.primary }]}>
                          Unlock with Biometrics
                        </Text>
                      </Pressable>
                    ) : null}
                  </>
                ) : (
                  <>
                    <PinKeypad
                      value={password}
                      onChange={handlePinInput}
                      disabled={isLoading}
                      hasError={Boolean(errorMessage)}
                      leftAction={
                        biometricEnabled ? (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Unlock with Biometrics"
                            disabled={isLoading}
                            onPress={() => void handleBiometricUnlock()}
                            style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
                          >
                            <Fingerprint size={24} color={palette.primary} strokeWidth={2.1} />
                          </Pressable>
                        ) : undefined
                      }
                    />

                    <Pressable
                      accessibilityRole="button"
                      disabled={isLoading}
                      style={[styles.secondaryChipBtn, { justifyContent: 'center', minHeight: 44 }]}
                      onPress={() => {
                        setPassword('');
                        clearError();
                        setStep('recovery');
                      }}
                    >
                      <Text style={styles.secondaryChipText}>Forgot PIN?</Text>
                    </Pressable>
                  </>
                )}
              </View>
            </View>
          </View>

          <View style={styles.unlockFooter}>
            <AppIcon name="lock" color={palette.muted} size={13} />
            <Text style={styles.unlockFooterText}>
              Encrypted locally · Zero cloud sync
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
