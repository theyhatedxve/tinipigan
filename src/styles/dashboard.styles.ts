import { StyleSheet } from 'react-native';
import {
  colors,
  radius,
  scaleFontSize,
  spacing,
  typography,
  type ThemeColors,
} from './theme';

export function getDashboardStyles(palette: ThemeColors, largeText: boolean) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: palette.background,
    },
    container: {
      padding: spacing.xl,
      paddingTop: spacing.xxxl,
      paddingBottom: 40,
    },
    header: {
      marginBottom: spacing.xxl,
    },
    headerTopRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: spacing.md,
    },
    headerTextGroup: {
      flex: 1,
    },
    headerActionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    headerActionBtn: {
      minHeight: 48,
      minWidth: 48,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerActionBtnPressed: {
      opacity: 0.8,
    },
    headerActionLabel: {
      fontSize: scaleFontSize(typography.small, largeText),
      fontWeight: '700',
      color: palette.primary,
    },
    eyebrow: {
      fontSize: scaleFontSize(typography.caption, largeText),
      fontWeight: '700',
      letterSpacing: 2,
      color: palette.primary,
      marginBottom: 10,
    },
    title: {
      fontSize: scaleFontSize(typography.title, largeText),
      fontWeight: '800',
      color: palette.text,
    },
    subtitle: {
      fontSize: scaleFontSize(typography.body, largeText),
      color: palette.muted,
      marginTop: spacing.sm,
    },
    welcomeCard: {
      backgroundColor: palette.primary,
      padding: spacing.xxl,
      borderRadius: radius.xl,
      marginBottom: 28,
    },
    welcomeLabel: {
      color: palette.welcomeEyebrow,
      fontSize: scaleFontSize(typography.caption, largeText),
      fontWeight: '700',
      letterSpacing: 1.5,
    },
    welcomeTitle: {
      color: palette.primaryText,
      fontSize: scaleFontSize(23, largeText),
      fontWeight: '800',
      marginTop: spacing.md,
    },
    welcomeText: {
      color: palette.softText,
      fontSize: scaleFontSize(typography.body, largeText),
      lineHeight: scaleFontSize(21, largeText),
      marginTop: 10,
    },
    summaryLine: {
      color: palette.primaryText,
      fontSize: scaleFontSize(typography.small, largeText),
      fontWeight: '700',
      marginTop: spacing.md,
    },
    sectionTitle: {
      color: palette.text,
      fontSize: scaleFontSize(typography.section, largeText),
      fontWeight: '700',
      marginBottom: spacing.lg,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: spacing.md + 2,
    },
    footer: {
      color: palette.muted,
      textAlign: 'center',
      fontSize: scaleFontSize(typography.small, largeText),
      marginTop: 36,
    },
  });
}

export const dashboardStyles = getDashboardStyles(colors, false);
