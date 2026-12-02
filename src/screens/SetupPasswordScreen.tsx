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
import { useSetupPasswordForm } from '../logic/auth/useAuthForms';
import { getSetupAuthStyles } from '../styles/auth.styles';

const BRAND_LOGO = require('../../assets/analytics-ribbon-icon.png');

export function SetupPasswordScreen() {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getSetupAuthStyles(palette, isDark, preferences.largeText);

  const {
    biometricAvailable,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    enableBio,
    setEnableBio,
    isLoading,
    passwordError,
    confirmError,
    errorMessage,
    handleSubmit,
  } = useSetupPasswordForm();

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.heroCard}>
            <View style={styles.heroWaveOuter} />
            <View style={styles.heroWaveInner} />

            <View style={styles.heroTextColumn}>
              <Text accessibilityRole="header" style={styles.heroTitle}>
                {'Set up\nTinipigan'}
              </Text>
              <Text style={styles.heroSubtitle}>
                Your records stay on this device.
              </Text>
            </View>

            <View style={styles.heroIconTile} accessible={false}>
              <Image
                source={BRAND_LOGO}
                style={styles.heroIconImage}
                resizeMode="cover"
              />
            </View>
          </View>

          <Text accessibilityRole="header" style={styles.sectionHeading}>
            Create a master password
          </Text>
          <Text style={styles.sectionSubtitle}>
            You’ll use it to unlock Tinipigan.
          </Text>

          {errorMessage ? (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorBannerText}>{errorMessage}</Text>
            </View>
          ) : null}

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Master password</Text>
            <TextInput
              accessibilityLabel="Master password"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isLoading}
              onChangeText={setPassword}
              placeholder="Enter a password"
              placeholderTextColor={palette.muted}
              secureTextEntry
              style={[styles.input, passwordError ? styles.inputError : null]}
              value={password}
            />
            {passwordError ? (
              <Text accessibilityRole="alert" style={styles.fieldErrorText}>
                {passwordError}
              </Text>
            ) : (
              <Text style={styles.helperText}>At least 8 characters</Text>
            )}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Confirm password</Text>
            <TextInput
              accessibilityLabel="Confirm master password"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isLoading}
              onChangeText={setConfirmPassword}
              onSubmitEditing={handleSubmit}
              placeholder="Re-enter your password"
              placeholderTextColor={palette.muted}
              returnKeyType="done"
              secureTextEntry
              style={[styles.input, confirmError ? styles.inputError : null]}
              value={confirmPassword}
            />
            {confirmError ? (
              <Text accessibilityRole="alert" style={styles.fieldErrorText}>
                {confirmError}
              </Text>
            ) : null}
          </View>

          {biometricAvailable ? (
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
                accessibilityState={{ checked: enableBio, disabled: isLoading }}
                disabled={isLoading}
                onPress={() => setEnableBio(!enableBio)}
                style={[
                  styles.pillSwitchTrack,
                  enableBio && styles.pillSwitchTrackOn,
                ]}
              >
                <View
                  style={[
                    styles.pillSwitchKnob,
                    enableBio && styles.pillSwitchKnobOn,
                  ]}
                />
              </Pressable>
            </View>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: isLoading }}
            disabled={isLoading}
            onPress={() => {
              void handleSubmit();
            }}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.primaryButtonPressed,
              isLoading && styles.primaryButtonDisabled,
            ]}
          >
            <Text style={styles.primaryButtonLabel}>
              {isLoading ? 'Encrypting space…' : 'Create encrypted space'}
            </Text>
          </Pressable>

          <View style={styles.footerNotice}>
            <View style={styles.footerLockIcon} accessible={false}>
              <AppIcon name="lock" color={palette.muted} size={15} />
            </View>
            <Text style={styles.footerNoticeText}>
              Keep your password somewhere safe. There’s no cloud reset.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
