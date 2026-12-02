import { StyleSheet } from 'react-native';
import {
  colors,
  radius,
  scaleFontSize,
  spacing,
  typography,
  type ThemeColors,
} from './theme';

export function getCalendarStyles(
  palette: ThemeColors,
  isDark: boolean,
  largeText: boolean
) {
  const size = (value: number) => scaleFontSize(value, largeText);
  const ctaPurple = '#7525D8';
  const insetBg = isDark ? '#1A1328' : '#F6F2FC';
  const chipIdleBg = isDark ? '#211932' : '#F3EEF9';
  const chipActiveBg = isDark ? '#332154' : '#EADCFB';
  const mintBg = isDark ? '#143322' : '#E3F9EA';
  const mintText = isDark ? '#6EE7B7' : '#1B6E36';
  const medBg = isDark ? '#3B2D12' : '#FEF3C7';
  const medText = isDark ? '#F7D070' : '#92400E';
  const highBg = isDark ? '#3B1822' : '#FEE2E2';
  const highText = isDark ? '#FCA5A5' : '#B91C1C';

  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: palette.background,
    },
    screenContainer: {
      flex: 1,
      paddingHorizontal: 18,
      paddingTop: 14,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      marginBottom: 12,
    },
    headerTextGroup: {
      flex: 1,
    },
    headerTitle: {
      fontSize: size(28),
      fontWeight: '800',
      color: palette.text,
      letterSpacing: -0.5,
    },
    headerSubtitle: {
      fontSize: size(13),
      color: palette.muted,
      marginTop: 2,
    },
    addIconButton: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: ctaPurple,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryAction: {
      minHeight: 40,
      paddingHorizontal: 14,
      borderRadius: 12,
      backgroundColor: ctaPurple,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryActionPressed: {
      opacity: 0.86,
    },
    primaryActionLabel: {
      color: '#FFFFFF',
      fontSize: size(13),
      fontWeight: '700',
    },
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: 14,
      paddingHorizontal: 12,
      minHeight: 42,
      gap: 8,
      marginBottom: 10,
    },
    searchInput: {
      flex: 1,
      color: palette.text,
      fontSize: size(14),
      paddingVertical: 6,
    },
    controlsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      marginBottom: 12,
    },
    segmentedWrap: {
      flexDirection: 'row',
      backgroundColor: chipIdleBg,
      borderRadius: 12,
      padding: 3,
      gap: 2,
    },
    segmentedBtn: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 9,
      alignItems: 'center',
      justifyContent: 'center',
    },
    segmentedBtnActive: {
      backgroundColor: palette.surface,
    },
    segmentedText: {
      fontSize: size(12),
      fontWeight: '600',
      color: palette.muted,
    },
    segmentedTextActive: {
      color: palette.primary,
      fontWeight: '700',
    },
    navCluster: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    navStepBtn: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    todayBtn: {
      minHeight: 34,
      paddingHorizontal: 10,
      borderRadius: 10,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    todayBtnText: {
      fontSize: size(12),
      fontWeight: '700',
      color: palette.text,
    },
    scrollContent: {
      paddingBottom: 36,
      gap: 14,
    },

    // Main Calendar Card
    calendarCard: {
      backgroundColor: palette.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: palette.border,
      overflow: 'hidden',
    },
    periodBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: insetBg,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
    },
    periodTitle: {
      fontSize: size(16),
      fontWeight: '800',
      color: palette.text,
    },
    periodCounts: {
      fontSize: size(12),
      fontWeight: '600',
      color: palette.muted,
      fontVariant: ['tabular-nums'],
    },
    weekdayRow: {
      flexDirection: 'row',
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: palette.border,
      paddingVertical: 8,
    },
    weekdayLabel: {
      flex: 1,
      textAlign: 'center',
      fontSize: size(10),
      fontWeight: '700',
      color: palette.muted,
    },
    monthGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    dayCell: {
      width: '14.285%',
      minHeight: 54,
      paddingVertical: 6,
      paddingHorizontal: 2,
      alignItems: 'center',
      borderRightWidth: StyleSheet.hairlineWidth,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
      gap: 4,
    },
    dayCellSelected: {
      backgroundColor: chipActiveBg,
    },
    dayNumberCircle: {
      width: 26,
      height: 26,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dayNumberCircleToday: {
      backgroundColor: ctaPurple,
    },
    dayNumberText: {
      fontSize: size(12),
      fontWeight: '700',
      color: palette.text,
      fontVariant: ['tabular-nums'],
    },
    dayNumberMuted: {
      color: palette.muted,
      opacity: 0.45,
    },
    dayNumberTodayText: {
      color: '#FFFFFF',
    },
    dotsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 3,
    },
    dotTaskHigh: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: '#EF4444',
    },
    dotTaskMed: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: '#F59E0B',
    },
    dotTaskDone: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: '#16A34A',
    },
    dotIncome: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: ctaPurple,
    },

    // Week View
    weekList: {
      padding: 12,
      gap: 8,
    },
    weekDayRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      backgroundColor: insetBg,
      borderRadius: 14,
      padding: 12,
      gap: 12,
    },
    weekDayCol: {
      width: 44,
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
      backgroundColor: insetBg,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: palette.border,
      padding: 14,
      alignItems: 'center',
      gap: 4,
    },
    yearMonthTitle: {
      fontSize: size(15),
      fontWeight: '800',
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

    // Day Preview Pop-up Modal
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(13, 9, 22, 0.55)',
      justifyContent: 'center',
      paddingHorizontal: 18,
      paddingVertical: 28,
    },
    modalCard: {
      backgroundColor: palette.surface,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: palette.border,
      maxHeight: '82%',
      overflow: 'hidden',
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 18,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
      gap: 10,
    },
    modalTitleWrap: {
      flex: 1,
      gap: 2,
    },
    modalTitle: {
      color: palette.text,
      fontSize: size(18),
      fontWeight: '800',
      letterSpacing: -0.3,
    },
    modalSubtitle: {
      color: palette.muted,
      fontSize: size(12),
      fontWeight: '600',
    },
    modalCloseBtn: {
      width: 34,
      height: 34,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    modalBody: {
      padding: 18,
      gap: 10,
    },
    modalFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 10,
      paddingHorizontal: 18,
      paddingVertical: 14,
      borderTopWidth: 1,
      borderTopColor: palette.border,
    },
    secondaryBtn: {
      minHeight: 42,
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
      fontWeight: '700',
    },

    // Selected Day Strip & Task/Income Pills
    selectedDaySection: {
      padding: 14,
      borderTopWidth: 1,
      borderTopColor: palette.border,
      gap: 8,
    },
    selectedDayHeader: {
      fontSize: size(13),
      fontWeight: '800',
      color: palette.text,
    },
    scheduleItemPill: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 12,
      paddingVertical: 9,
      borderRadius: 12,
      backgroundColor: insetBg,
      gap: 8,
    },
    scheduleItemPillHigh: {
      backgroundColor: highBg,
    },
    scheduleItemPillMed: {
      backgroundColor: medBg,
    },
    scheduleItemPillIncome: {
      backgroundColor: mintBg,
    },
    scheduleItemTitle: {
      flex: 1,
      fontSize: size(13),
      fontWeight: '700',
      color: palette.text,
    },
    scheduleItemTitleDone: {
      textDecorationLine: 'line-through',
      color: palette.muted,
    },
    scheduleItemBadge: {
      fontSize: size(11),
      fontWeight: '700',
      color: palette.muted,
    },
    scheduleItemBadgeHigh: {
      color: highText,
    },
    scheduleItemBadgeMed: {
      color: medText,
    },
    scheduleItemBadgeIncome: {
      color: mintText,
      fontVariant: ['tabular-nums'],
    },

    // Summary Footer inside Calendar Card
    summaryFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderTopWidth: 1,
      borderTopColor: palette.border,
      gap: 10,
    },
    summaryEyebrow: {
      fontSize: size(10),
      fontWeight: '700',
      letterSpacing: 0.7,
      color: palette.muted,
    },
    summaryHeading: {
      fontSize: size(14),
      fontWeight: '800',
      color: palette.text,
      marginTop: 2,
    },

    // Bottom 3 Snapshot Cards (This month, Upcoming tasks, Needs attention)
    snapshotCard: {
      backgroundColor: palette.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: palette.border,
      padding: 16,
      gap: 10,
    },
    snapshotHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    snapshotTitle: {
      fontSize: size(15),
      fontWeight: '800',
      color: palette.text,
    },
    snapshotRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },
    snapshotLabel: {
      fontSize: size(13),
      color: palette.muted,
      fontWeight: '500',
    },
    snapshotValue: {
      fontSize: size(14),
      fontWeight: '800',
      color: palette.text,
      fontVariant: ['tabular-nums'],
    },
    snapshotDangerValue: {
      fontSize: size(14),
      fontWeight: '800',
      color: palette.danger,
      fontVariant: ['tabular-nums'],
    },
    upcomingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: insetBg,
      borderRadius: 10,
      paddingHorizontal: 10,
      paddingVertical: 8,
      gap: 8,
    },
    upcomingTitle: {
      flex: 1,
      fontSize: size(13),
      fontWeight: '600',
      color: palette.text,
    },
    upcomingDate: {
      fontSize: size(12),
      fontWeight: '600',
      color: palette.muted,
    },

    // Legacy Event Editor styles kept for CalendarEventEditorScreen & EventCard
    card: {
      backgroundColor: palette.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: palette.border,
      paddingHorizontal: 16,
      paddingVertical: 14,
      marginBottom: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    cardPressed: { opacity: 0.86 },
    cardIconTile: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: palette.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardTextWrap: { flex: 1, gap: 3 },
    cardTitle: {
      fontSize: size(16),
      fontWeight: '700',
      color: palette.text,
    },
    scheduleText: {
      fontSize: size(13),
      fontWeight: '500',
      color: palette.muted,
    },
    centerState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.xxl,
    },
    emptyTitle: {
      fontSize: size(20),
      fontWeight: '800',
      color: palette.text,
      textAlign: 'center',
    },
    emptyMessage: {
      fontSize: size(15),
      color: palette.muted,
      textAlign: 'center',
      marginTop: 6,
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
    editorKeyboardWrap: { flex: 1 },
    editorHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 14,
      paddingBottom: 10,
      gap: 12,
    },
    editorHeaderLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      flex: 1,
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
    editorTitle: {
      fontSize: size(26),
      fontWeight: '800',
      color: palette.text,
    },
    deleteIconButton: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    editorScrollContent: {
      flexGrow: 1,
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 24,
    },
    sectionCard: {
      backgroundColor: palette.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: palette.border,
      padding: 16,
      marginBottom: 14,
    },
    fieldLabel: {
      fontSize: size(14),
      fontWeight: '700',
      color: palette.text,
      marginBottom: 8,
    },
    textInput: {
      minHeight: 50,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: size(15),
      color: palette.text,
      backgroundColor: palette.background,
      marginBottom: 12,
    },
    descriptionInput: { minHeight: 88, textAlignVertical: 'top' },
    toggleRow: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
      gap: 12,
    },
    toggleLabelWrap: { flex: 1 },
    toggleTitle: {
      fontSize: size(15),
      fontWeight: '700',
      color: palette.text,
    },
    toggleHint: {
      fontSize: size(13),
      color: palette.muted,
      marginTop: 2,
    },
    presetRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 12,
    },
    presetButton: {
      minHeight: 38,
      paddingHorizontal: 14,
      borderRadius: 12,
      backgroundColor: palette.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    presetButtonLabel: {
      fontSize: size(13),
      fontWeight: '700',
      color: palette.primary,
    },
    rangeInputsRow: { flexDirection: 'row', gap: 10 },
    dateCol: { flex: 3 },
    timeCol: { flex: 2 },
    reminderChoicesWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 10,
    },
    reminderOption: {
      minHeight: 40,
      paddingHorizontal: 14,
      borderRadius: 12,
      backgroundColor: chipIdleBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    reminderOptionActive: { backgroundColor: chipActiveBg },
    reminderOptionLabel: {
      fontSize: size(13),
      fontWeight: '600',
      color: palette.muted,
    },
    reminderOptionLabelActive: {
      color: palette.primary,
      fontWeight: '700',
    },
    editorFooter: {
      paddingHorizontal: 20,
      paddingTop: 10,
      paddingBottom: 18,
      backgroundColor: palette.background,
    },
    saveButtonReady: {
      minHeight: 54,
      borderRadius: 18,
      backgroundColor: ctaPurple,
      alignItems: 'center',
      justifyContent: 'center',
    },
    saveButtonReadyLabel: {
      color: '#FFFFFF',
      fontSize: size(16),
      fontWeight: '700',
    },
  });
}

export const calendarStyles = getCalendarStyles(colors, false, false);
