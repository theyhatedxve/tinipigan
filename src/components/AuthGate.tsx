import { Stack } from 'expo-router';
import { ActivityIndicator, Text, View } from 'react-native';

import { useAuth } from '../context/AuthContext';
import { useAuthRedirect } from '../logic/auth/useAuthRedirect';
import { authStyles as styles } from '../styles/auth.styles';
import { colors } from '../styles/theme';

export function AuthGate() {
  const { status, isPrivacyMasked } = useAuth();
  useAuthRedirect(status);

  if (status === 'loading') {
    return (
      <View style={styles.loadingCenter}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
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
