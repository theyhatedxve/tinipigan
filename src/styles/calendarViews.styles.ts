import { StyleSheet } from 'react-native';
import { scaleFontSize, type ThemeColors } from './theme';

export function getCalendarViewStyles(
  palette: ThemeColors,
  isDark: boolean,
  largeText: boolean
) {
  const size = (value: number) => scaleFontSize(value, largeText);
  const insetBg = isDark ? '#1A1328' : '#F6F2FC';
  const mintBg = isDark ? '#143322' : '#E6F7ED';
  const mintText = isDark ? '#6EE7B7' : '#1B6E36';
  const medBg = isDark ? '#3B2D12' : '#FEF3C7';
  const medText = isDark ? '#F7D070' : '#92400E';
  const highBg = isDark ? '#3B1822' : '#FEE2E2';
  const highText = isDark ? '#FCA5A5' : '#B91C1C';

  return StyleSheet.create({
    // Week View (hairline-divided days)
    weekList: {
      paddingHorizontal: 14,
    },
    weekDayRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      paddingVertical: 12,
      gap: 12,
    },
    weekDayDivider: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
    },
    weekDayCol: {
      width: 42,
      alignItems: 'center',
      gap: 2,
    },
    weekDayName: {
      fontSize: size(10),
      fontWeight: '700',
      color: palette.muted,
    },
    weekDayItems: {
      flex: 1,
      gap: 6,
    },
    weekEmptyText: {
      fontSize: size(12),
      color: palette.muted,
      paddingTop: 6,
    },

    // Year View (2-column 12 months)
    yearGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      padding: 12,
      justifyContent: 'space-between',
      gap: 10,
    },
    yearMonthCard: {
      width: '48%',
      backgroundColor: palette.background,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: palette.border,
      padding: 13,
      alignItems: 'center',
      gap: 3,
    },
    yearMonthTitle: {
      fontSize: size(15),
      fontWeight: '700',
      color: palette.text,
    },
    yearMonthSub: {
      fontSize: size(12),
      color: palette.muted,
    },
    yearMonthIncome: {
      fontSize: size(12),
      fontWeight: '700',
      color: palette.primary,
      fontVariant: ['tabular-nums'],
    },

    // Schedule Item Rows
    scheduleItemPill: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 11,
      paddingVertical: 8,
      borderRadius: 10,
      backgroundColor: insetBg,
      gap: 8,
    },
    scheduleItemPillHigh: { backgroundColor: highBg },
    scheduleItemPillMed: { backgroundColor: medBg },
    scheduleItemPillIncome: { backgroundColor: mintBg },
    scheduleItemTitle: {
      flex: 1,
      fontSize: size(13),
      fontWeight: '600',
      color: palette.text,
    },
    scheduleItemTitleDone: {
      textDecorationLine: 'line-through',
      color: palette.muted,
    },
    scheduleItemBadge: {
      fontSize: size(11),
      fontWeight: '600',
      color: palette.muted,
    },
    scheduleItemBadgeHigh: { color: highText },
    scheduleItemBadgeMed: { color: medText },
    scheduleItemBadgeIncome: {
      color: mintText,
      fontVariant: ['tabular-nums'],
    },

    // Summary Footer
    summaryFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 13,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
      gap: 10,
    },
    summaryHeading: {
      fontSize: size(14),
      fontWeight: '700',
      color: palette.text,
    },
    summarySubtitle: {
      fontSize: size(12),
      color: palette.muted,
      marginTop: 1,
    },

    // Snapshot Cards (hairline-divided rows)
    snapshotCard: {
      backgroundColor: palette.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: palette.border,
      paddingHorizontal: 16,
      paddingTop: 15,
      paddingBottom: 6,
      gap: 6,
    },
    snapshotTitle: {
      fontSize: size(15),
      fontWeight: '700',
      color: palette.text,
      letterSpacing: -0.2,
      marginBottom: 4,
    },
    snapshotRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 10,
      gap: 10,
    },
    rowDivider: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
    },
    snapshotLabel: {
      fontSize: size(13),
      color: palette.muted,
      fontWeight: '500',
    },
    snapshotValue: {
      fontSize: size(14),
      fontWeight: '700',
      color: palette.text,
      fontVariant: ['tabular-nums'],
    },
    snapshotDangerValue: {
      fontSize: size(14),
      fontWeight: '700',
      color: palette.danger,
      fontVariant: ['tabular-nums'],
    },
    upcomingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      gap: 10,
    },
    upcomingTitle: {
      flex: 1,
      fontSize: size(13),
      fontWeight: '600',
      color: palette.text,
    },
    upcomingDate: {
      fontSize: size(12),
      fontWeight: '500',
      color: palette.muted,
      fontVariant: ['tabular-nums'],
    },
    emptySnapshotText: {
      fontSize: size(13),
      color: palette.muted,
      paddingTop: 4,
      paddingBottom: 12,
    },

    // Day Preview Modal
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(13, 9, 22, 0.52)',
      justifyContent: 'center',
      paddingHorizontal: 18,
      paddingVertical: 28,
    },
    modalCard: {
      backgroundColor: palette.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: palette.border,
      maxHeight: '82%',
      overflow: 'hidden',
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 18,
      paddingTop: 16,
      paddingBottom: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: palette.border,
      gap: 10,
    },
    modalTitleWrap: { flex: 1, gap: 2 },
    modalTitle: {
      color: palette.text,
      fontSize: size(17),
      fontWeight: '700',
      letterSpacing: -0.2,
    },
    modalSubtitle: {
      color: palette.muted,
      fontSize: size(12),
      fontWeight: '500',
    },
    modalCloseBtn: {
      width: 32,
      height: 32,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    modalBody: { padding: 16, gap: 8 },
    modalFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 10,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
    },
    secondaryBtn: {
      minHeight: 40,
      paddingHorizontal: 16,
      borderRadius: 12,
      backgroundColor: insetBg,
      borderWidth: 1,
      borderColor: palette.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    secondaryBtnText: {
      color: palette.text,
      fontSize: size(13),
      fontWeight: '600',
    },
  });
}
