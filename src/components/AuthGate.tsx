import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Text, View } from 'react-native';

import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { useAuthRedirect } from '../logic/auth/useAuthRedirect';
import { authStyles as styles } from '../styles/auth.styles';

export function AuthGate() {
  const { status, isPrivacyMasked } = useAuth();
  const { palette, isDark, preferences } = usePreferences();
  useAuthRedirect(status);

  if (status === 'loading') {
    return (
      <View style={styles.loadingCenter}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <ActivityIndicator color={palette.primary} size="large" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: preferences.reduceMotion ? 'none' : 'default',
        }}
      />
      {isPrivacyMasked ? (
        <View style={styles.privacyOverlay} pointerEvents="none">
          <Text style={styles.privacyOverlayTitle}>Tinipigan 💜</Text>
          <Text style={styles.privacyOverlaySubtitle}>
            Private Offline Space
          </Text>
        </View>
      ) : null}
    </>
  );
}
