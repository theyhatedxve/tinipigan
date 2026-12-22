import { Pressable, StyleSheet, Text } from 'react-native';

export function DesktopButton({ title, onPress, disabled = false, accessibilityLabel }: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, (pressed || disabled) && styles.dimmed]}>
      <Text style={styles.label}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignSelf: 'flex-start', borderRadius: 8, backgroundColor: '#7525d8',
    paddingVertical: 10, paddingHorizontal: 14 },
  label: { color: '#fff', fontWeight: '600' },
  dimmed: { opacity: 0.55 },
});
