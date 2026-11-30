
import { StyleSheet, Text, View } from 'react-native';

import {
  colors,
  radius,
  spacing,
  typography,
} from '../../design/tokens/theme';

export type ModuleCardProps = {
  title: string;
  description: string;
  icon: string;
};

export function ModuleCard({
  title,
  description,
  icon,
}: ModuleCardProps) {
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

const styles = StyleSheet.create({
  card: {
    width: '47%',
    minHeight: 158,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  icon: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.primary,
  },
  title: {
    fontSize: typography.cardTitle,
    fontWeight: '700',
    color: colors.text,
  },
  description: {
    fontSize: typography.small,
    color: colors.muted,
    marginTop: spacing.xs,
  },
  status: {
    fontSize: typography.caption,
    color: colors.primary,
    marginTop: spacing.md,
    fontWeight: '600',
  },
});
