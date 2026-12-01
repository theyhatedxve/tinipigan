import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../components/AppButton';
import { useUnlockForm } from '../logic/auth/useAuthForms';
import { authStyles as styles } from '../styles/auth.styles';
import { colors } from '../styles/theme';

export function UnlockScreen() {
  const {
    biometricEnabled,
    password,
    setPassword,
    isLoading,
    errorMessage,
    handlePasswordUnlock,
    handleBiometricUnlock,
  } = useUnlockForm();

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
            <Text style={styles.eyebrow}>LOCKED</Text>
            <Text accessibilityRole="header" style={styles.title}>
              Welcome back 💜
            </Text>
            <Text style={styles.subtitle}>
              Unlock Tinipigan to view your private records.
            </Text>
          </View>

          <View style={styles.card}>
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
                onSubmitEditing={handlePasswordUnlock}
                placeholder="Enter your password"
                placeholderTextColor={colors.muted}
                returnKeyType="go"
                secureTextEntry
                style={styles.input}
                value={password}
              />
            </View>

            <AppButton
              disabled={isLoading}
              onPress={handlePasswordUnlock}
              title={isLoading ? 'Unlocking...' : 'Unlock'}
            />

            {biometricEnabled ? (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: isLoading }}
                disabled={isLoading}
                onPress={handleBiometricUnlock}
                style={styles.secondaryAction}
              >
                <Text style={styles.secondaryActionLabel}>
                  Unlock with Biometrics
                </Text>
              </Pressable>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
