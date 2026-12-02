import { StyleSheet } from 'react-native';
import {
  radius,
  scaleFontSize,
  spacing,
  typography,
  type ThemeColors,
} from './theme';

export function getSettingsStyles(
  palette: ThemeColors,
  largeText: boolean,
  isDark = false
) {
  const size = (value: number) => scaleFontSize(value, largeText);
  const ctaPurple = '#7525D8';
  const chipIdleBg = isDark ? '#211932' : '#F3EEF9';
  const chipActiveBg = isDark ? '#332154' : '#EADCFB';
  const dangerTileBg = isDark ? '#3B1822' : '#FDECEC';

  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: palette.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 20,
      paddingTop: 14,
      paddingBottom: 12,
    },
    backIconButton: {
      width: 48,
      height: 48,
      borderRadius: 16,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      fontSize: size(28),
      fontWeight: '800',
      color: palette.text,
      letterSpacing: -0.4,
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingTop: 6,
      paddingBottom: 36,
      gap: 20,
    },
    sectionBlock: {
      gap: 12,
    },
    sectionHeading: {
      fontSize: size(20),
      fontWeight: '800',
      color: palette.text,
      letterSpacing: -0.3,
    },
    menuCard: {
      backgroundColor: palette.surface,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: palette.border,
      overflow: 'hidden',
    },
    menuRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 14,
      gap: 14,
    },
    menuRowPressed: {
      opacity: 0.86,
    },
    menuIconTile: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: palette.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    menuIconTileDanger: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: dangerTileBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    menuTextWrap: {
      flex: 1,
      gap: 3,
    },
    menuTitle: {
      fontSize: size(16),
      fontWeight: '700',
      color: palette.text,
    },
    menuTitleDanger: {
      fontSize: size(16),
      fontWeight: '700',
      color: palette.danger,
    },
    menuSubtitle: {
      fontSize: size(13),
      fontWeight: '500',
      color: palette.muted,
    },
    expandedBody: {
      paddingHorizontal: 16,
      paddingBottom: 16,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: palette.border,
      gap: 10,
    },
    themeRow: {
      flexDirection: 'row',
      gap: 10,
    },
    themeOption: {
      flex: 1,
      minHeight: 44,
      borderRadius: 14,
      backgroundColor: chipIdleBg,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 12,
    },
    themeOptionActive: {
      backgroundColor: chipActiveBg,
    },
    themeOptionLabel: {
      fontSize: size(14),
      fontWeight: '600',
      color: palette.muted,
    },
    themeOptionLabelActive: {
      color: palette.primary,
      fontWeight: '700',
    },
    settingRow: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: palette.border,
    },
    firstSettingRow: {
      borderTopWidth: 0,
      paddingTop: 0,
    },
    settingTextWrap: {
      flex: 1,
    },
    settingTitle: {
      fontSize: size(15),
      fontWeight: '700',
      color: palette.text,
    },
    settingHint: {
      fontSize: size(13),
      color: palette.muted,
      marginTop: 2,
      lineHeight: size(18),
    },
    badge: {
      backgroundColor: palette.primaryLight,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 10,
    },
    badgeText: {
      fontSize: size(12),
      fontWeight: '700',
      color: palette.primary,
    },
    actionButton: {
      marginTop: 4,
      minHeight: 46,
      borderRadius: 14,
      backgroundColor: ctaPurple,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 16,
    },
    secondaryButton: {
      marginTop: 4,
      minHeight: 46,
      borderRadius: 14,
      backgroundColor: chipIdleBg,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 16,
    },
    actionButtonPressed: {
      opacity: 0.85,
    },
    actionButtonLabel: {
      fontSize: size(14),
      fontWeight: '700',
      color: '#FFFFFF',
    },
    secondaryButtonLabel: {
      fontSize: size(14),
      fontWeight: '700',
      color: palette.primary,
    },
    infoBanner: {
      backgroundColor: palette.primaryLight,
      borderRadius: 16,
      padding: spacing.md,
    },
    infoBannerText: {
      fontSize: size(typography.small),
      fontWeight: '600',
      color: palette.text,
    },
    errorBanner: {
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.danger,
      borderRadius: radius.md,
      padding: spacing.md,
    },
    errorBannerText: {
      fontSize: size(typography.small),
      fontWeight: '600',
      color: palette.danger,
    },
  });
}
