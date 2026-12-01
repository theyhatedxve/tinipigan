import { Pressable, Text, View } from 'react-native';
import { usePreferences } from '../context/PreferencesContext';
import { getModuleCardStyles } from '../styles/components.styles';

export type ModuleCardProps = {
  title: string;
  description: string;
  icon: string;
  statusText: string;
  onPress?: () => void;
};

export function ModuleCard({
  title,
  description,
  icon,
  statusText,
  onPress,
}: ModuleCardProps) {
  const { palette, preferences } = usePreferences();
  const styles = getModuleCardStyles(palette, preferences.largeText);

  const isInteractive = Boolean(onPress);
  const label = `${title}. ${description}. ${statusText}.`;

  if (isInteractive) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      >
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>{icon}</Text>
        </View>

        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        <Text style={styles.status}>{statusText}</Text>
      </Pressable>
    );
  }

  return (
    <View
      style={[styles.card, styles.comingSoonCard]}
      accessible
      accessibilityLabel={label}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{icon}</Text>
      </View>

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      <Text style={[styles.status, styles.comingSoonStatus]}>{statusText}</Text>
    </View>
  );
}
