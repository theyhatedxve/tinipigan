import { StyleSheet } from 'react-native';
import {
  colors,
  radius,
  scaleFontSize,
  spacing,
  typography,
  type ThemeColors,
} from './theme';

export const buttonStyles = StyleSheet.create({
  button: {
    minHeight: 48,
    minWidth: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    color: colors.primaryText,
    fontSize: 15,
    fontWeight: '700',
  },
});

export const errorBoundaryStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
    backgroundColor: colors.background,
  },
  title: {
    fontSize: typography.heading,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  message: {
    fontSize: typography.body,
    color: colors.muted,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
});

export function getModuleCardStyles(palette: ThemeColors, largeText: boolean) {
  return StyleSheet.create({
    card: {
      flexBasis: '47%',
      flexGrow: 1,
      minHeight: 158,
      padding: spacing.lg,
      borderRadius: radius.lg,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
    },
    cardPressed: {
      opacity: 0.85,
      borderColor: palette.primary,
    },
    comingSoonCard: {
      opacity: 0.78,
    },
    iconContainer: {
      width: 42,
      height: 42,
      borderRadius: radius.md,
      backgroundColor: palette.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.md,
    },
    icon: {
      fontSize: scaleFontSize(22, largeText),
      fontWeight: '700',
      color: palette.primary,
    },
    title: {
      fontSize: scaleFontSize(typography.cardTitle, largeText),
      fontWeight: '700',
      color: palette.text,
    },
    description: {
      fontSize: scaleFontSize(typography.small, largeText),
      color: palette.muted,
      marginTop: spacing.xs,
    },
    status: {
      fontSize: scaleFontSize(typography.caption, largeText),
      color: palette.primary,
      marginTop: spacing.md,
      fontWeight: '700',
    },
    comingSoonStatus: {
      color: palette.muted,
      fontWeight: '600',
    },
  });
}

export const moduleCardStyles = getModuleCardStyles(colors, false);

export const moduleScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 40,
  },
  message: {
    marginTop: spacing.lg,
    color: colors.muted,
    textAlign: 'center',
    fontSize: 15,
  },
});

export const sectionHeaderStyles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: typography.section,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    marginTop: spacing.xs,
    fontSize: typography.body,
    color: colors.muted,
  },
});
