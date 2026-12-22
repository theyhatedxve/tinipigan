import { StyleSheet, Text, TextInput, View } from 'react-native';
import { DesktopButton } from './DesktopButton';

export function DesktopAuthCard({
  mode, password, confirmation, busy, onPasswordChange, onConfirmationChange, onSubmit,
}: {
  mode: 'setup' | 'locked';
  password: string;
  confirmation: string;
  busy: boolean;
  onPasswordChange: (value: string) => void;
  onConfirmationChange: (value: string) => void;
  onSubmit: () => void;
}) {
  const isSetup = mode === 'setup';
  return (
    <View style={styles.authCard}>
      <Text accessibilityRole="header" style={styles.heading}>
        {isSetup ? 'Set up Tinipigan' : 'Unlock Tinipigan'}
      </Text>
      <Text style={styles.secondary}>Master password</Text>
      <TextInput accessibilityLabel="Master password" secureTextEntry value={password}
        editable={!busy} onChangeText={onPasswordChange} maxLength={256}
        onSubmitEditing={isSetup ? undefined : onSubmit} style={styles.input} />
      {isSetup && <>
        <Text style={styles.secondary}>Confirm password</Text>
        <TextInput accessibilityLabel="Confirm password" secureTextEntry value={confirmation}
          editable={!busy} onChangeText={onConfirmationChange} onSubmitEditing={onSubmit}
          maxLength={256} style={styles.input} />
      </>}
      <DesktopButton title={isSetup ? 'Create workspace' : 'Unlock'}
        disabled={busy || !password} onPress={onSubmit} />
    </View>
  );
}

const styles = StyleSheet.create({
  authCard: { width: '90%', maxWidth: 420, alignSelf: 'center', marginTop: 56,
    padding: 24, borderRadius: 16, backgroundColor: '#fff', gap: 12 },
  heading: { color: '#2b0d4f', fontSize: 22, fontWeight: '700' },
  secondary: { color: '#4d425e', fontSize: 14 },
  input: { borderWidth: 1, borderColor: '#cfc2de', borderRadius: 8, color: '#261735',
    minHeight: 42, padding: 10, backgroundColor: '#fff' },
});
