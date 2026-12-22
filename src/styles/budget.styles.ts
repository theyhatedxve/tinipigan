import { StyleSheet } from 'react-native';
import { getBudgetManageStyles } from './budgetManage.styles';
import { scaleFontSize, type ThemeColors } from './theme';

export function getBudgetStyles(
  palette: ThemeColors,
  largeText: boolean,
  isDark = false
) {
  const size = (value: number) => scaleFontSize(value, largeText);
  const softPillBg = isDark ? '#2B1D47' : '#EFE7FC';
  const trackBg = isDark ? '#2A203E' : '#EAE2F7';
  const greenBg = isDark ? '#143322' : '#E6F7ED';
  const greenText = isDark ? '#6EE7B7' : '#1B6E36';
  const dangerBg = isDark ? '#3B1822' : '#FEECEC';

  const core = StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: palette.background,
    },
    navRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 18,
      paddingBottom: 6,
      gap: 10,
    },
    navLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    backBtn: {
      width: 36,
      height: 36,
      marginLeft: -8,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      color: isDark ? '#FFFFFF' : '#2B0D4F',
      fontSize: size(18),
      fontWeight: '700',
      letterSpacing: -0.3,
    },
    monthPillBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: softPillBg,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 999,
    },
    monthPillText: {
      color: palette.primary,
      fontSize: size(13),
      fontWeight: '700',
    },
    content: {
      paddingHorizontal: 18,
      paddingTop: 10,
      paddingBottom: 40,
      gap: 22,
    },
    heroBlock: {
      alignItems: 'flex-start',
      gap: 4,
      paddingHorizontal: 2,
    },
    heroLabel: {
      color: palette.muted,
      fontSize: size(13),
      fontWeight: '500',
    },
    heroAmount: {
      color: isDark ? '#FFFFFF' : '#2B0D4F',
      fontSize: size(40),
      fontWeight: '800',
      letterSpacing: -1.3,
      fontVariant: ['tabular-nums'],
    },
    heroMeta: {
      color: palette.muted,
      fontSize: size(13),
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
    actionsRow: {
      flexDirection: 'row',
      gap: 10,
    },
    actionPrimary: {
      flex: 1,
      minHeight: 48,
      borderRadius: 14,
      backgroundColor: palette.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
    },
    actionPrimaryText: {
      color: palette.primaryText,
      fontSize: size(14),
      fontWeight: '700',
    },
    actionSecondary: {
      flex: 1,
      minHeight: 48,
      borderRadius: 14,
      backgroundColor: softPillBg,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
    },
    actionSecondaryText: {
      color: palette.primary,
      fontSize: size(14),
      fontWeight: '700',
    },
    overviewCard: {
      backgroundColor: palette.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: palette.border,
      padding: 16,
      gap: 10,
    },
    overviewTopRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
    },
    overviewSpent: {
      color: palette.text,
      fontSize: size(14),
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
    overviewTotal: {
      color: palette.muted,
      fontSize: size(13),
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
    overviewTrack: {
      height: 8,
      borderRadius: 4,
      backgroundColor: trackBg,
      overflow: 'hidden',
    },
    overviewFill: {
      height: '100%',
      borderRadius: 4,
      backgroundColor: palette.primary,
    },
    overviewFillOver: {
      height: '100%',
      borderRadius: 4,
      backgroundColor: palette.danger,
    },
    errorBanner: {
      backgroundColor: dangerBg,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    errorText: {
      color: palette.danger,
      fontSize: size(13),
      fontWeight: '600',
    },
    successBanner: {
      backgroundColor: greenBg,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    successText: {
      color: greenText,
      fontSize: size(13),
      fontWeight: '600',
    },
    sectionBlock: { gap: 10 },
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 4,
    },
    sectionHeading: {
      fontSize: size(15),
      fontWeight: '700',
      color: palette.text,
      letterSpacing: -0.2,
    },
    addEnvelopeLink: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingVertical: 4,
      paddingHorizontal: 6,
    },
    addEnvelopeText: {
      color: palette.primary,
      fontSize: size(13),
      fontWeight: '700',
    },
    groupSurface: {
      backgroundColor: palette.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: palette.border,
      overflow: 'hidden',
    },
    divider: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
      marginLeft: 64,
    },
  });

  return {
    ...core,
    ...getBudgetManageStyles(palette, largeText, isDark),
  };
}
