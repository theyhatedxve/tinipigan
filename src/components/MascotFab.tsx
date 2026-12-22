import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePreferences } from '../context/PreferencesContext';
import { MASCOT_CONFIG } from '../logic/mascot/mascotConfig';
import type { MascotMood } from '../logic/mascot/mascotTypes';
import { getMascotStyles } from '../styles/mascot.styles';
import { MascotAvatar } from './MascotAvatar';

type MascotFabProps = {
  mood: MascotMood;
  onPress: () => void;
};

export function MascotFab({ mood, onPress }: MascotFabProps) {
  const { palette, preferences } = usePreferences();
  const insets = useSafeAreaInsets();
  const styles = getMascotStyles(palette, preferences.largeText, insets.bottom);

  const dotColor =
    mood === 'happy'
      ? palette.success
      : mood === 'warning'
        ? palette.warning
        : mood === 'thinking'
          ? palette.primary
          : palette.success;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${MASCOT_CONFIG.name}`}
      onPress={onPress}
      style={({ pressed }) => [styles.fab, pressed && { opacity: 0.88 }]}
    >
      <MascotAvatar mood={mood} size={42} />
      <View style={[styles.fabDot, { backgroundColor: dotColor }]} />
    </Pressable>
  );
}
