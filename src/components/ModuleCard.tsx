import { Text, View } from 'react-native';
import { moduleCardStyles as styles } from '../styles/components.styles';

export type ModuleCardProps = {
  title: string;
  description: string;
  icon: string;
};

export function ModuleCard({ title, description, icon }: ModuleCardProps) {
  return (
    <View
      style={styles.card}
      accessible
      accessibilityLabel={`${title}. ${description}. Coming soon.`}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{icon}</Text>
      </View>

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      <Text style={styles.status}>Coming soon</Text>
    </View>
  );
}
