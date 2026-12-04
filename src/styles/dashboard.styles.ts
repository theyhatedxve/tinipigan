import { StyleSheet } from 'react-native';
import { colors, scaleFontSize, type ThemeColors } from './theme';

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
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 36,
      gap: 16,
    },

    // Deep Purple Command Hero
    heroCard: {
      backgroundColor: '#2B0D4F',
      borderRadius: 26,
      padding: 18,
      overflow: 'hidden',
      gap: 16,
    },
    heroWaveOuter: {
      position: 'absolute',
      right: -46,
      top: -42,
      width: 190,
      height: 190,
      borderRadius: 95,
      borderWidth: 22,
      borderColor: 'rgba(157, 78, 221, 0.24)',
    },
    heroWaveInner: {
      position: 'absolute',
      left: -48,
      bottom: -74,
      width: 150,
      height: 150,
      borderRadius: 75,
      borderWidth: 16,
      borderColor: 'rgba(199, 125, 255, 0.16)',
    },
    topNavRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    headerIconBtn: {
      width: 40,
      height: 40,
      borderRadius: 13,
      backgroundColor: 'rgba(255, 255, 255, 0.13)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.16)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerIconBtnPressed: {
      opacity: 0.78,
    },
    datePill: {
      backgroundColor: 'rgba(255, 255, 255, 0.13)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.16)',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
    },
    datePillText: {
      fontSize: size(11),
      fontWeight: '700',
      letterSpacing: 0.6,
      color: '#EAE2FA',
    },
    greetingBlock: {
      gap: 4,
    },
    greetingTitle: {
      fontSize: size(28),
      fontWeight: '800',
      letterSpacing: -0.6,
      color: '#FFFFFF',
    },
    greetingSubtitle: {
      fontSize: size(13),
      color: '#D5C6F0',
      fontWeight: '500',
    },

    // 3-column Totals Row inside Hero
    totalsRow: {
      flexDirection: 'row',
      gap: 8,
    },
    totalCard: {
      flex: 1,
      backgroundColor: 'rgba(255, 255, 255, 0.11)',
      borderRadius: 16,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.14)',
      paddingHorizontal: 11,
      paddingVertical: 12,
      gap: 6,
    },
    totalLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    totalLabel: {
      fontSize: size(11),
      fontWeight: '600',
      color: '#DDD1F5',
      flexShrink: 1,
    },
    totalCount: {
      fontSize: size(23),
      fontWeight: '800',
      color: '#FFFFFF',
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
      borderRadius: 16,
      paddingHorizontal: 14,
      paddingVertical: 12,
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
      gap: 10,
      flex: 1,
    },
    widgetIconTile: {
      width: 34,
      height: 34,
      borderRadius: 11,
      backgroundColor: pillBg,
      alignItems: 'center',
      justifyContent: 'center',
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
      borderRadius: 15,
      paddingHorizontal: 12,
      paddingVertical: 12,
      gap: 4,
    },
    incomeMetricPrimary: {
      borderWidth: 1,
      borderColor: isDark ? '#4C2B87' : '#D9C4FA',
    },
    incomeMetricEyebrow: {
      fontSize: size(10),
      fontWeight: '700',
      letterSpacing: 0.7,
      color: palette.muted,
    },
    incomeMetricValue: {
      fontSize: size(17),
      fontWeight: '800',
      color: palette.text,
      fontVariant: ['tabular-nums'],
    },
    incomeMetricPrimaryValue: {
      color: palette.primary,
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
      borderRadius: 14,
      paddingHorizontal: 12,
      paddingVertical: 11,
      gap: 10,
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
    upcomingDatePill: {
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
    },
    upcomingDate: {
      fontSize: size(11),
      fontWeight: '700',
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
      paddingVertical: 12,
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
      fontSize: size(16),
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
      fontSize: size(24),
      fontWeight: '800',
      color: palette.text,
      fontVariant: ['tabular-nums'],
    },
    protectionSubLabel: {
      fontSize: size(11),
      color: palette.muted,
      fontWeight: '600',
    },
    protectionTrack: {
      flex: 1,
      height: 10,
      borderRadius: 5,
      backgroundColor: trackBg,
      overflow: 'hidden',
    },
    protectionFill: {
      height: '100%',
      borderRadius: 5,
      backgroundColor: ctaPurple,
    },
    checkRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: insetBg,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      gap: 8,
    },
    checkLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    checkDot: {
      width: 8,
      height: 8,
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
      fontWeight: '500',
    },
    backupCta: {
      minHeight: 48,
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

    emptyText: {
      fontSize: size(13),
      color: palette.muted,
    },
    pressed: {
      opacity: 0.84,
    },
  });
}

export const dashboardStyles = getDashboardStyles(colors, false, false);
