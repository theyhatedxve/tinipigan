import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../components/AppButton';
import { useSetupPasswordForm } from '../logic/auth/useAuthForms';
import { authStyles as styles } from '../styles/auth.styles';
import { colors } from '../styles/theme';

export function SetupPasswordScreen() {
  const {
    biometricAvailable,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    enableBio,
    setEnableBio,
    isLoading,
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
          <View style={styles.header}>
            <Text style={styles.eyebrow}>PRIVATE OFFLINE SPACE</Text>
            <Text accessibilityRole="header" style={styles.title}>
              Protect Tinipigan 💜
            </Text>
            <Text style={styles.subtitle}>
              Create a master password to encrypt your local data on this phone.
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.noticeBox}>
              <Text style={styles.noticeText}>
                Remember this password. There is no cloud reset — lost data can
                only be restored from your encrypted backup passphrase.
              </Text>
            </View>

            {errorMessage ? (
              <View style={styles.errorBox} accessibilityRole="alert">
                <Text style={styles.errorText}>{errorMessage}</Text>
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
                placeholder="At least 8 characters"
                placeholderTextColor={colors.muted}
                secureTextEntry
                style={styles.input}
                value={password}
              />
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
                placeholder="Re-enter password"
                placeholderTextColor={colors.muted}
                returnKeyType="done"
                secureTextEntry
                style={styles.input}
                value={confirmPassword}
              />
            </View>

            {biometricAvailable ? (
              <View style={styles.toggleRow}>
                <View style={styles.toggleLabelWrap}>
                  <Text style={styles.toggleTitle}>Enable biometric unlock</Text>
                  <Text style={styles.toggleHint}>
                    Optional quick unlock; password remains required as fallback.
                  </Text>
                </View>
                <Switch
                  accessibilityLabel="Enable biometric unlock"
                  disabled={isLoading}
                  onValueChange={setEnableBio}
                  trackColor={{
                    false: colors.border,
                    true: colors.primary,
                  }}
                  value={enableBio}
                />
              </View>
            ) : null}

            <AppButton
              disabled={isLoading}
              onPress={handleSubmit}
              title={
                isLoading ? 'Encrypting space...' : 'Create Encrypted Space'
              }
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
