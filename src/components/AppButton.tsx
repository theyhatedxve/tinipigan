import { useMemo } from 'react';
import { Pressable, Text } from 'react-native';
import { usePreferences } from '../context/PreferencesContext';
import { getButtonStyles } from '../styles/components.styles';

export type AppButtonProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
};

export function AppButton({
  title,
  onPress,
  disabled = false,
}: AppButtonProps) {
  const { palette } = usePreferences();
  const styles = useMemo(() => getButtonStyles(palette), [palette]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={styles.label}>{title}</Text>
    </Pressable>
  );
}
