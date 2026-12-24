import { StyleSheet } from 'react-native';

import {
  radius,
  scaleFontSize,
  spacing,
  typography,
  type ThemeColors,
} from './theme';

export function getMascotWelcomeStyles(
  palette: ThemeColors,
  largeText: boolean
) {
  return StyleSheet.create({
    container: {
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.lg,
      paddingBottom: spacing.xl,
      alignItems: 'center',
    },
    headline: {
      fontSize: scaleFontSize(typography.heading - 2, largeText),
      fontWeight: '700',
      letterSpacing: -0.4,
      color: palette.text,
      textAlign: 'center',
    },
    actionGrid: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    actionTile: {
      width: '48.5%',
      flexGrow: 1,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: radius.lg,
      padding: spacing.md,
      gap: 4,
    },
    actionTileLabel: {
      fontSize: scaleFontSize(typography.body, largeText),
      fontWeight: '600',
      color: palette.text,
      marginTop: spacing.xs,
    },
    actionTileHint: {
      fontSize: scaleFontSize(typography.caption, largeText),
      color: palette.muted,
    },
    secondaryRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginTop: spacing.md,
    },
    secondaryChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs + 2,
      borderRadius: 999,
      backgroundColor: palette.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
    },
    secondaryChipText: {
      fontSize: scaleFontSize(typography.small, largeText),
      fontWeight: '500',
      color: palette.text,
    },
  });
}
