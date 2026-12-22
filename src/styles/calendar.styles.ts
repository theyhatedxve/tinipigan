import { StyleSheet } from 'react-native';
import { getCalendarEditorStyles } from './calendarEditor.styles';
import { getCalendarViewStyles } from './calendarViews.styles';
import { colors, scaleFontSize, type ThemeColors } from './theme';

export function getCalendarStyles(
  palette: ThemeColors,
  isDark: boolean,
  largeText: boolean
) {
  const size = (value: number) => scaleFontSize(value, largeText);
  const heroBg = isDark ? '#211038' : '#2B0D4F';
  const heroBorder = isDark ? '#3B245E' : '#2B0D4F';
  const heroMuted = '#C9B8E8';
  const chipActiveBg = isDark ? '#332154' : '#E8D9FB';

  const core = StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: palette.background,
    },
    screenContainer: {
      flex: 1,
      paddingHorizontal: 16,
    },

    // Flat Brand Masthead
    heroCard: {
      backgroundColor: heroBg,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: heroBorder,
      paddingHorizontal: 18,
      paddingTop: 18,
      paddingBottom: 16,
      gap: 14,
      marginBottom: 14,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    headerTextGroup: {
      flex: 1,
      gap: 2,
    },
    headerTitle: {
      fontSize: size(26),
      fontWeight: '800',
      color: '#FFFFFF',
      letterSpacing: -0.6,
    },
    headerSubtitle: {
      fontSize: size(13),
      color: heroMuted,
      fontWeight: '400',
    },
    addIconButton: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: palette.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryAction: {
      minHeight: 40,
      paddingHorizontal: 14,
      borderRadius: 12,
      backgroundColor: palette.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryActionPressed: {
      opacity: 0.82,
    },
    primaryActionLabel: {
      color: palette.primaryText,
      fontSize: size(13),
      fontWeight: '700',
    },
    controlsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    segmentedWrap: {
      flexDirection: 'row',
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      borderRadius: 10,
      padding: 3,
      gap: 2,
    },
    segmentedBtn: {
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    segmentedBtnActive: {
      backgroundColor: '#FFFFFF',
    },
    segmentedText: {
      fontSize: size(12),
      fontWeight: '600',
      color: heroMuted,
    },
    segmentedTextActive: {
      color: '#2B0D4F',
      fontWeight: '700',
    },
    navCluster: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    navStepBtn: {
      width: 32,
      height: 32,
      borderRadius: 8,
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    todayBtn: {
      minHeight: 32,
      paddingHorizontal: 10,
      borderRadius: 8,
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    todayBtnText: {
      fontSize: size(12),
      fontWeight: '600',
      color: '#FFFFFF',
    },

    // Search
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: 12,
      paddingHorizontal: 12,
      minHeight: 42,
      gap: 8,
      marginBottom: 12,
    },
    searchInput: {
      flex: 1,
      color: palette.text,
      fontSize: size(14),
      paddingVertical: 6,
    },
    scrollContent: {
      paddingBottom: 28,
      gap: 16,
    },

    // Main Calendar Card
    calendarCard: {
      backgroundColor: palette.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: palette.border,
      overflow: 'hidden',
    },
    periodBar: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: palette.border,
    },
    periodTitle: {
      fontSize: size(16),
      fontWeight: '700',
      color: palette.text,
      letterSpacing: -0.2,
    },
    periodCounts: {
      fontSize: size(12),
      fontWeight: '500',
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
      fontWeight: '600',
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
      backgroundColor: palette.primary,
    },
    dayNumberText: {
      fontSize: size(12),
      fontWeight: '600',
      color: palette.text,
      fontVariant: ['tabular-nums'],
    },
    dayNumberMuted: {
      color: palette.muted,
      opacity: 0.4,
    },
    dayNumberTodayText: {
      color: palette.primaryText,
      fontWeight: '700',
    },
    dotsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 3,
    },
    dotTaskHigh: {
      width: 5,
      height: 5,
      borderRadius: 3,
      backgroundColor: '#DC2626',
    },
    dotTaskMed: {
      width: 5,
      height: 5,
      borderRadius: 3,
      backgroundColor: '#D97706',
    },
    dotTaskDone: {
      width: 5,
      height: 5,
      borderRadius: 3,
      backgroundColor: '#16A34A',
    },
    dotIncome: {
      width: 5,
      height: 5,
      borderRadius: 3,
      backgroundColor: palette.primary,
    },
  });

  return {
    ...core,
    ...getCalendarViewStyles(palette, isDark, largeText),
    ...getCalendarEditorStyles(palette, isDark, largeText),
  };
}

export const calendarStyles = getCalendarStyles(colors, false, false);
