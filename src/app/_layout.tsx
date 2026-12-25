import { Lexend_800ExtraBold } from '@expo-google-fonts/lexend';
import { useFonts } from 'expo-font';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthGate } from '../components/AuthGate';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { UpdateAvailablePrompt } from '../components/UpdateAvailablePrompt';
import { AuthProvider } from '../context/AuthContext';
import { PreferencesProvider } from '../context/PreferencesContext';

export default function RootLayout() {
  useFonts({ Lexend_800ExtraBold });

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <AuthProvider>
          <PreferencesProvider>
            <AuthGate />
            <UpdateAvailablePrompt />
          </PreferencesProvider>
        </AuthProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
