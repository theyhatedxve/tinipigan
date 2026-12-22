import { StyleSheet } from 'react-native';
import { getDashboardWidgetStyles } from './dashboardWidgets.styles';
import { colors, scaleFontSize, type ThemeColors } from './theme';

export function getDashboardStyles(
  palette: ThemeColors,
  largeText: boolean,
  isDark = false
) {
  const size = (value: number) => scaleFontSize(value, largeText);
  const heroBg = isDark ? '#211038' : '#2B0D4F';
  const heroBorder = isDark ? '#3B245E' : '#2B0D4F';
  const heroDivider = 'rgba(255, 255, 255, 0.14)';
  const heroMuted = '#C9B8E8';
  const amberBg = isDark ? '#2E220D' : '#FFF8E6';
  const amberBorder = isDark ? '#6E5015' : '#F0D594';
  const amberText = isDark ? '#F7D070' : '#7C4700';

  const core = StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: palette.background,
    },
    container: {
      paddingHorizontal: 16,
      paddingTop: 10,
      paddingBottom: 40,
      gap: 20,
    },

    // Brand Hero Masthead (flat, typographic, hairline-divided)
    heroCard: {
      backgroundColor: heroBg,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: heroBorder,
      paddingHorizontal: 18,
      paddingTop: 14,
      paddingBottom: 18,
      gap: 18,
    },
    heroTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    heroMenuBtn: {
      width: 36,
      height: 36,
      marginLeft: -8,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroDateText: {
      fontSize: size(12),
      fontWeight: '600',
      color: heroMuted,
      letterSpacing: 0.2,
    },
    heroGreetingWrap: {
      gap: 4,
    },
    greetingTitle: {
      fontSize: size(28),
      fontWeight: '800',
      letterSpacing: -0.7,
      color: '#FFFFFF',
    },
    greetingSubtitle: {
      fontSize: size(13),
      color: heroMuted,
      fontWeight: '400',
    },
    totalsStrip: {
      flexDirection: 'row',
      alignItems: 'stretch',
      paddingTop: 14,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: heroDivider,
    },
    totalCell: {
      flex: 1,
      alignItems: 'flex-start',
      gap: 2,
      paddingRight: 8,
    },
    totalCellBorder: {
      borderLeftWidth: StyleSheet.hairlineWidth,
      borderLeftColor: heroDivider,
      paddingLeft: 14,
    },
    totalCount: {
      fontSize: size(24),
      fontWeight: '800',
      color: '#FFFFFF',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.4,
    },
    totalLabel: {
      fontSize: size(12),
      fontWeight: '500',
      color: heroMuted,
    },

    // Overdue Alert Strip
    overdueBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: amberBg,
      borderWidth: 1,
      borderColor: amberBorder,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 11,
      gap: 10,
    },
    overdueLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flex: 1,
    },
    overdueDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: '#D97706',
    },
    overdueText: {
      fontSize: size(13),
      fontWeight: '600',
      color: amberText,
    },
    overdueLink: {
      fontSize: size(13),
      fontWeight: '700',
      color: palette.primary,
    },

    // Flat Single-Level Section Card
    sectionCard: {
      backgroundColor: palette.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: palette.border,
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 14,
      gap: 14,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 8,
    },
    sectionTitle: {
      fontSize: size(15),
      fontWeight: '700',
      color: palette.text,
      letterSpacing: -0.2,
    },
    sectionAction: {
      fontSize: size(13),
      fontWeight: '600',
      color: palette.primary,
    },
    liveInline: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    liveDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: '#16A34A',
    },
    liveLabel: {
      fontSize: size(12),
      fontWeight: '500',
      color: palette.muted,
    },

    // Income Activity (single focal figure + quiet secondary)
    incomeHeadlineRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      gap: 12,
      paddingBottom: 4,
    },
    incomePrimaryBlock: {
      flex: 1,
      gap: 2,
    },
    incomePrimaryValue: {
      fontSize: size(28),
      fontWeight: '800',
      color: palette.text,
      letterSpacing: -0.6,
      fontVariant: ['tabular-nums'],
    },
    incomeMetricLabel: {
      fontSize: size(12),
      fontWeight: '500',
      color: palette.muted,
    },
    incomeSecondaryBlock: {
      alignItems: 'flex-end',
      gap: 2,
    },
    incomeSecondaryValue: {
      fontSize: size(15),
      fontWeight: '700',
      color: palette.text,
      fontVariant: ['tabular-nums'],
    },

    // Hairline-Divided List Rows (zero nested boxes)
    listWrap: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
    },
    listRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      gap: 12,
    },
    listRowDivider: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
    },
    listIconCircle: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: palette.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rowBody: {
      flex: 1,
      gap: 1,
    },
    rowTitle: {
      fontSize: size(14),
      fontWeight: '600',
      color: palette.text,
    },
    rowSubtitle: {
      fontSize: size(12),
      color: palette.muted,
    },
    rowTrailingValue: {
      fontSize: size(12),
      fontWeight: '600',
      color: palette.muted,
      fontVariant: ['tabular-nums'],
    },
    emptyText: {
      fontSize: size(13),
      color: palette.muted,
      lineHeight: size(19),
    },
    pressed: {
      opacity: 0.72,
    },
  });

  const widgets = getDashboardWidgetStyles(palette, largeText, isDark);
  return { ...core, ...widgets };
}

export const dashboardStyles = getDashboardStyles(colors, false, false);
