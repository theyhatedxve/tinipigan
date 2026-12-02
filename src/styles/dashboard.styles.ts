import { StyleSheet } from 'react-native';
import {
  colors,
  scaleFontSize,
  spacing,
  type ThemeColors,
} from './theme';

export function getDashboardStyles(
  palette: ThemeColors,
  largeText: boolean,
  isDark = false
) {
  const size = (value: number) => scaleFontSize(value, largeText);
  const ctaPurple = '#7525D8';
  const insetBg = isDark ? '#1A1328' : '#F6F2FC';
  const amberBg = isDark ? '#3B2D12' : '#FDF2DA';
  const amberBorder = isDark ? '#8C6718' : '#EAD196';
  const amberText = isDark ? '#F7D070' : '#7C4700';
  const mintBg = isDark ? '#143322' : '#E3F9EA';
  const mintText = isDark ? '#6EE7B7' : '#1B6E36';
  const pillBg = isDark ? '#251B3B' : '#EFE7FC';
  const trackBg = isDark ? '#2D2246' : '#E8DFF7';

  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: palette.background,
    },
    container: {
      paddingHorizontal: 18,
      paddingTop: 14,
      paddingBottom: 36,
      gap: 16,
    },
    topNavRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    datePill: {
      backgroundColor: pillBg,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 12,
    },
    datePillText: {
      fontSize: size(12),
      fontWeight: '700',
      letterSpacing: 0.4,
      color: palette.primary,
    },
    greetingBlock: {
      gap: 4,
      marginTop: 2,
    },
    greetingTitle: {
      fontSize: size(30),
      fontWeight: '800',
      letterSpacing: -0.6,
      color: palette.text,
    },
    greetingSubtitle: {
      fontSize: size(14),
      color: palette.muted,
      fontWeight: '500',
    },
    headerIconBtn: {
      width: 44,
      height: 44,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerIconBtnPressed: {
      opacity: 0.78,
    },

    // 3-column Totals Row
    totalsRow: {
      flexDirection: 'row',
      gap: 10,
    },
    totalCard: {
      flex: 1,
      backgroundColor: palette.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: palette.border,
      paddingHorizontal: 12,
      paddingVertical: 14,
      gap: 8,
    },
    totalLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    totalLabel: {
      fontSize: size(12),
      fontWeight: '600',
      color: palette.muted,
      flexShrink: 1,
    },
    totalCount: {
      fontSize: size(24),
      fontWeight: '800',
      color: palette.text,
      fontVariant: ['tabular-nums'],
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
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: '#D97706',
    },
    overdueText: {
      fontSize: size(13),
      fontWeight: '700',
      color: amberText,
    },
    overdueLink: {
      fontSize: size(13),
      fontWeight: '700',
      color: palette.primary,
    },

    // Dashboard Widget Card
    widgetCard: {
      backgroundColor: palette.surface,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: palette.border,
      padding: 16,
      gap: 14,
    },
    widgetHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    widgetHeaderLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flex: 1,
    },
    widgetTitle: {
      fontSize: size(16),
      fontWeight: '800',
      color: palette.text,
      letterSpacing: -0.2,
    },
    viewAllText: {
      fontSize: size(13),
      fontWeight: '700',
      color: palette.primary,
    },
    livePill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: mintBg,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
    },
    liveDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: '#16A34A',
    },
    livePillText: {
      fontSize: size(11),
      fontWeight: '700',
      color: mintText,
    },
    readyPill: {
      backgroundColor: pillBg,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
    },
    readyPillText: {
      fontSize: size(11),
      fontWeight: '700',
      color: palette.primary,
    },

    // Income Activity
    incomeMetricsRow: {
      flexDirection: 'row',
      gap: 10,
    },
    incomeMetricBox: {
      flex: 1,
      backgroundColor: insetBg,
      borderRadius: 14,
      paddingHorizontal: 12,
      paddingVertical: 11,
      gap: 4,
    },
    incomeMetricEyebrow: {
      fontSize: size(10),
      fontWeight: '700',
      letterSpacing: 0.6,
      color: palette.muted,
    },
    incomeMetricValue: {
      fontSize: size(16),
      fontWeight: '800',
      color: palette.text,
      fontVariant: ['tabular-nums'],
    },

    // Recent Credentials
    rowList: {
      gap: 8,
    },
    credentialRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: insetBg,
      borderRadius: 14,
      paddingHorizontal: 12,
      paddingVertical: 11,
      gap: 12,
    },
    credentialAvatar: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: palette.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    credentialTextWrap: {
      flex: 1,
      gap: 1,
    },
    credentialTitle: {
      fontSize: size(14),
      fontWeight: '700',
      color: palette.text,
    },
    credentialSub: {
      fontSize: size(12),
      color: palette.muted,
    },

    // Upcoming Tasks
    upcomingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: insetBg,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      gap: 9,
    },
    taskDotOverdue: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: '#EF4444',
    },
    taskDotSoon: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: '#F59E0B',
    },
    taskDotNormal: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: palette.primary,
    },
    upcomingTitle: {
      flex: 1,
      fontSize: size(14),
      fontWeight: '600',
      color: palette.text,
    },
    upcomingDate: {
      fontSize: size(12),
      fontWeight: '600',
      color: palette.muted,
      fontVariant: ['tabular-nums'],
    },

    // World Clocks
    clockRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: insetBg,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 11,
      gap: 10,
    },
    clockLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flex: 1,
    },
    clockCity: {
      fontSize: size(14),
      fontWeight: '700',
      color: palette.text,
    },
    localBadge: {
      backgroundColor: pillBg,
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 6,
    },
    localBadgeText: {
      fontSize: size(10),
      fontWeight: '700',
      color: palette.primary,
    },
    clockRight: {
      alignItems: 'flex-end',
    },
    clockTime: {
      fontSize: size(14),
      fontWeight: '800',
      color: palette.text,
      fontVariant: ['tabular-nums'],
    },
    clockDate: {
      fontSize: size(11),
      color: palette.muted,
      marginTop: 1,
    },
    addCityButton: {
      alignItems: 'center',
      paddingVertical: 6,
    },
    addCityText: {
      fontSize: size(13),
      fontWeight: '700',
      color: palette.primary,
    },
    cityPickerWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      paddingTop: 4,
    },
    cityChip: {
      backgroundColor: pillBg,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 10,
    },
    cityChipText: {
      fontSize: size(12),
      fontWeight: '700',
      color: palette.primary,
    },

    // Vault Protection
    protectionTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    protectionScore: {
      fontSize: size(22),
      fontWeight: '800',
      color: palette.text,
      fontVariant: ['tabular-nums'],
    },
    protectionSubLabel: {
      fontSize: size(11),
      color: palette.muted,
    },
    protectionTrack: {
      flex: 1,
      height: 8,
      borderRadius: 4,
      backgroundColor: trackBg,
      overflow: 'hidden',
    },
    protectionFill: {
      height: '100%',
      borderRadius: 4,
      backgroundColor: ctaPurple,
    },
    checkRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    checkLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    checkDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: '#16A34A',
    },
    checkLabel: {
      fontSize: size(13),
      fontWeight: '700',
      color: palette.text,
    },
    checkDetail: {
      fontSize: size(12),
      color: palette.muted,
    },
    backupCta: {
      minHeight: 46,
      borderRadius: 14,
      backgroundColor: ctaPurple,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 2,
    },
    backupCtaLabel: {
      color: '#FFFFFF',
      fontSize: size(14),
      fontWeight: '700',
    },

    // Empty widget text & Your Space grid
    emptyText: {
      fontSize: size(13),
      color: palette.muted,
    },
    sectionTitle: {
      color: palette.text,
      fontSize: size(19),
      fontWeight: '800',
      letterSpacing: -0.2,
      marginTop: 4,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: spacing.md + 2,
    },
    pressed: {
      opacity: 0.84,
    },
  });
}

export const dashboardStyles = getDashboardStyles(colors, false, false);
