import { useState } from 'react';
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
import { useUnlockForm } from '../logic/auth/useAuthForms';
import { getSetupAuthStyles } from '../styles/auth.styles';

const APP_ICON = require('../../assets/analytics-ribbon-icon.png');

export function UnlockScreen() {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getSetupAuthStyles(palette, isDark, preferences.largeText);
  const [showPassword, setShowPassword] = useState(false);

  const {
    biometricEnabled,
    password,
    setPassword,
    isLoading,
    errorMessage,
    handlePasswordUnlock,
    handleBiometricUnlock,
  } = useUnlockForm();

  const firstName = preferences.displayName.trim().split(/\s+/)[0];

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { justifyContent: 'center' }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand Hero Card */}
          <View style={styles.heroCard}>
            <View style={styles.heroWaveOuter} />
            <View style={styles.heroWaveInner} />

            <View style={styles.heroTextColumn}>
              <View style={styles.heroProfileChip}>
                <AppIcon name="lock" size={12} color="#FFFFFF" />
                <Text style={styles.heroProfileChipText}>LOCKED SPACE</Text>
              </View>
              <Text accessibilityRole="header" style={styles.heroTitle}>
                {firstName ? `Welcome back,\n${firstName}` : 'Welcome\nback'}
              </Text>
              <Text style={styles.heroSubtitle}>
                Unlock Tinipigan to access your encrypted records.
              </Text>
            </View>

            <View style={styles.heroIconTile}>
              <Image
                source={APP_ICON}
                style={styles.heroIconImage}
                resizeMode="cover"
                accessibilityIgnoresInvertColors
              />
            </View>
          </View>

          {errorMessage ? (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorBannerText}>{errorMessage}</Text>
            </View>
          ) : null}

          <View style={styles.formCard}>
            <View>
              <Text style={styles.label}>Master password</Text>
              <View style={styles.passwordInputWrap}>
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
                  accessibilityLabel={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                  onPress={() => setShowPassword((prev) => !prev)}
                  style={styles.eyeToggleBtn}
                >
                  <AppIcon
                    name={showPassword ? 'eye-off' : 'eye'}
                    size={18}
                    color={palette.muted}
                  />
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
                {isLoading ? 'Unlocking…' : 'Unlock'}
              </Text>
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
                <AppIcon name="shield-check" size={16} color={palette.primary} />
                <Text
                  style={[
                    styles.secondaryChipText,
                    { color: palette.primary },
                  ]}
                >
                  Unlock with Biometrics
                </Text>
              </Pressable>
            ) : null}
          </View>

          <View style={styles.footerNotice}>
            <View style={styles.footerLockIcon} accessible={false}>
              <AppIcon name="lock" color={palette.muted} size={15} />
            </View>
            <Text style={styles.footerNoticeText}>
              Encrypted locally on this device. No cloud sync.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
