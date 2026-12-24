import { Pressable, Text, View } from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import {
  MASCOT_CONFIG,
  MASCOT_PRIMARY_ACTIONS,
  MASCOT_SECONDARY_ACTIONS,
  type MascotQuickAction,
} from '../logic/mascot/mascotConfig';
import { getMascotWelcomeStyles } from '../styles/mascotWelcome.styles';
import { AppIcon } from './AppIcon';
import { MascotTalkingPortrait } from './MascotTalkingPortrait';

type MascotWelcomeProps = {
  onSelectAction: (action: MascotQuickAction) => void;
};

export function MascotWelcome({ onSelectAction }: MascotWelcomeProps) {
  const { palette, preferences } = usePreferences();
  const styles = getMascotWelcomeStyles(palette, preferences.largeText);

  return (
    <View style={styles.container}>
      <Text style={styles.headline}>{MASCOT_CONFIG.headline}</Text>
      <MascotTalkingPortrait />

      <View style={styles.actionGrid}>
        {MASCOT_PRIMARY_ACTIONS.map((action) => (
          <Pressable
            key={action.id}
            accessibilityRole="button"
            onPress={() => onSelectAction(action)}
            style={({ pressed }) => [
              styles.actionTile,
              pressed && { backgroundColor: palette.primaryLight },
            ]}
          >
            <AppIcon name={action.icon} size={18} color={palette.primary} />
            <Text style={styles.actionTileLabel}>{action.label}</Text>
            <Text style={styles.actionTileHint}>{action.hint}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.secondaryRow}>
        {MASCOT_SECONDARY_ACTIONS.map((action) => (
          <Pressable
            key={action.id}
            accessibilityRole="button"
            onPress={() => onSelectAction(action)}
            style={({ pressed }) => [
              styles.secondaryChip,
              pressed && { backgroundColor: palette.primaryLight },
            ]}
          >
            <AppIcon name={action.icon} size={14} color={palette.primary} />
            <Text style={styles.secondaryChipText}>{action.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
