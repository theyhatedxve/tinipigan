import { StyleSheet } from 'react-native';
import {
  radius,
  scaleFontSize,
  spacing,
  typography,
  type ThemeColors,
} from './theme';

export function getNoteModalStyles(
  palette: ThemeColors,
  isDark: boolean,
  largeText: boolean
) {
  const size = (value: number) => scaleFontSize(value, largeText);
  const chipActiveBg = isDark ? '#332154' : '#E8D9FB';

  return StyleSheet.create({
    centerState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.xxl,
    },
    emptyCard: {
      backgroundColor: palette.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: palette.border,
      paddingHorizontal: 24,
      paddingVertical: 32,
      alignItems: 'center',
      marginTop: 4,
    },
    emptyTitle: {
      fontSize: size(17),
      fontWeight: '700',
      color: palette.text,
      textAlign: 'center',
    },
    emptyMessage: {
      fontSize: size(13),
      color: palette.muted,
      textAlign: 'center',
      lineHeight: size(20),
      marginTop: 6,
      maxWidth: 260,
    },
    emptyCtaButton: {
      minHeight: 44,
      paddingHorizontal: 20,
      borderRadius: 12,
      backgroundColor: palette.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 18,
    },
    primaryActionLabel: {
      color: palette.primaryText,
      fontSize: size(14),
      fontWeight: '700',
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
      fontSize: size(typography.small),
      fontWeight: '600',
      color: palette.danger,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(13, 9, 22, 0.5)',
      justifyContent: 'center',
      paddingHorizontal: 22,
    },
    modalCard: {
      backgroundColor: palette.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: palette.border,
      overflow: 'hidden',
      maxHeight: '80%',
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 18,
      paddingVertical: 14,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: palette.border,
      gap: 10,
    },
    modalTitle: {
      fontSize: size(16),
      fontWeight: '700',
      color: palette.text,
      flex: 1,
    },
    modalBody: {
      paddingVertical: 4,
    },
    menuActionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 18,
      paddingVertical: 14,
    },
    menuActionRowActive: {
      backgroundColor: chipActiveBg,
    },
    menuActionText: {
      fontSize: size(15),
      fontWeight: '500',
      color: palette.text,
      flex: 1,
    },
    menuActionTextDanger: {
      fontSize: size(15),
      fontWeight: '600',
      color: palette.danger,
      flex: 1,
    },
  });
}
