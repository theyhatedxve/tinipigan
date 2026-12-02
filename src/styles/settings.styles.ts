import { StyleSheet } from 'react-native';
import {
  radius,
  scaleFontSize,
  spacing,
  typography,
  type ThemeColors,
} from './theme';

export function getSettingsStyles(palette: ThemeColors, largeText: boolean) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: palette.background,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
      backgroundColor: palette.surface,
    },
    backButton: {
      minHeight: 48,
      minWidth: 48,
      paddingHorizontal: spacing.md,
      borderRadius: radius.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    backButtonLabel: {
      fontSize: scaleFontSize(typography.body, largeText),
      fontWeight: '700',
      color: palette.primary,
    },
    topBarTitle: {
      fontSize: scaleFontSize(typography.cardTitle, largeText),
      fontWeight: '800',
      color: palette.text,
    },
    topBarSpacer: {
      width: 64,
    },
    scrollContent: {
      padding: spacing.xl,
      paddingBottom: spacing.xxxl,
    },
    sectionCard: {
      backgroundColor: palette.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: palette.border,
      padding: spacing.lg,
      marginBottom: spacing.lg,
    },
    sectionTitle: {
      fontSize: scaleFontSize(typography.cardTitle, largeText),
      fontWeight: '800',
      color: palette.text,
      marginBottom: spacing.sm,
    },
    themeRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginTop: spacing.xs,
    },
    themeOption: {
      flex: 1,
      minHeight: 48,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.background,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.sm,
    },
    themeOptionActive: {
      backgroundColor: palette.primary,
      borderColor: palette.primary,
    },
    themeOptionLabel: {
      fontSize: scaleFontSize(typography.body, largeText),
      fontWeight: '700',
      color: palette.text,
    },
    themeOptionLabelActive: {
      color: palette.primaryText,
    },
    settingRow: {
      minHeight: 54,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
      paddingVertical: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: palette.border,
    },
    firstSettingRow: {
      borderTopWidth: 0,
    },
    settingTextWrap: {
      flex: 1,
    },
    settingTitle: {
      fontSize: scaleFontSize(typography.body, largeText),
      fontWeight: '700',
      color: palette.text,
    },
    settingHint: {
      fontSize: scaleFontSize(typography.small, largeText),
      color: palette.muted,
      marginTop: 2,
      lineHeight: scaleFontSize(18, largeText),
    },
    badge: {
      backgroundColor: palette.primaryLight,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radius.sm,
    },
    badgeText: {
      fontSize: scaleFontSize(typography.caption, largeText),
      fontWeight: '700',
      color: palette.primary,
    },
    actionButton: {
      marginTop: spacing.md,
      minHeight: 48,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: palette.primary,
      backgroundColor: palette.background,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
    },
    actionButtonPressed: {
      opacity: 0.85,
    },
    actionButtonLabel: {
      fontSize: scaleFontSize(typography.body, largeText),
      fontWeight: '700',
      color: palette.primary,
    },
    dangerButton: {
      marginTop: spacing.md,
      minHeight: 48,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: palette.danger,
      backgroundColor: palette.surface,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
    },
    dangerButtonLabel: {
      fontSize: scaleFontSize(typography.body, largeText),
      fontWeight: '700',
      color: palette.danger,
    },
    infoBanner: {
      backgroundColor: palette.primaryLight,
      borderRadius: radius.md,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    infoBannerText: {
      fontSize: scaleFontSize(typography.small, largeText),
      fontWeight: '600',
      color: palette.text,
    },
    errorBanner: {
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.danger,
      borderRadius: radius.md,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    errorBannerText: {
      fontSize: scaleFontSize(typography.small, largeText),
      fontWeight: '600',
      color: palette.danger,
    },
    aboutText: {
      fontSize: scaleFontSize(typography.small, largeText),
      color: palette.muted,
      lineHeight: scaleFontSize(19, largeText),
    },
  });
}
