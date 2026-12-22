import { StyleSheet } from 'react-native';
import { getTaskEditorStyles } from './taskEditor.styles';
import { getTaskListStyles } from './taskList.styles';
import { getTaskModalStyles } from './taskModal.styles';
import { colors, scaleFontSize, type ThemeColors } from './theme';

export function getTasksStyles(
  palette: ThemeColors,
  isDark: boolean,
  largeText: boolean
) {
  const size = (value: number) => scaleFontSize(value, largeText);
  const heroBg = isDark ? '#211038' : '#2B0D4F';
  const heroBorder = isDark ? '#3B245E' : '#2B0D4F';
  const heroDivider = 'rgba(255, 255, 255, 0.14)';
  const heroMuted = '#C9B8E8';
  const chipIdleBg = isDark ? '#211932' : '#F2ECF9';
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

    // Flat Brand Masthead (matches DashboardHero)
    heroCard: {
      backgroundColor: heroBg,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: heroBorder,
      paddingHorizontal: 18,
      paddingTop: 18,
      paddingBottom: 16,
      gap: 16,
      marginBottom: 16,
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
    newTaskButton: {
      minHeight: 44,
      paddingHorizontal: 16,
      borderRadius: 12,
      backgroundColor: palette.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    newTaskButtonPressed: {
      opacity: 0.82,
    },
    newTaskButtonLabel: {
      color: palette.primaryText,
      fontSize: size(14),
      fontWeight: '700',
    },
    heroStatsStrip: {
      flexDirection: 'row',
      alignItems: 'stretch',
      paddingTop: 14,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: heroDivider,
    },
    heroStatCell: {
      flex: 1,
      alignItems: 'flex-start',
      gap: 2,
    },
    heroStatCellBorder: {
      borderLeftWidth: StyleSheet.hairlineWidth,
      borderLeftColor: heroDivider,
      paddingLeft: 14,
    },
    heroStatValue: {
      fontSize: size(22),
      fontWeight: '800',
      color: '#FFFFFF',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.3,
    },
    heroStatLabel: {
      fontSize: size(12),
      fontWeight: '500',
      color: heroMuted,
    },
    heroProgressTrack: {
      height: 4,
      borderRadius: 2,
      backgroundColor: 'rgba(255, 255, 255, 0.14)',
      overflow: 'hidden',
    },
    heroProgressFill: {
      height: '100%',
      borderRadius: 2,
      backgroundColor: '#C084FC',
    },

    // Search + Sort Toolbar
    toolbarRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 12,
    },
    searchBox: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: 12,
      paddingHorizontal: 12,
      minHeight: 42,
      gap: 8,
    },
    searchInput: {
      flex: 1,
      color: palette.text,
      fontSize: size(14),
      paddingVertical: 6,
    },
    sortChip: {
      minHeight: 42,
      paddingHorizontal: 12,
      borderRadius: 12,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    sortChipText: {
      fontSize: size(12),
      fontWeight: '600',
      color: palette.text,
    },
    tagsScroll: {
      paddingBottom: 12,
      gap: 8,
    },
    filterRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 14,
    },
    filterChip: {
      minHeight: 34,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: chipIdleBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    filterChipActive: {
      backgroundColor: chipActiveBg,
    },
    filterChipLabel: {
      fontSize: size(12),
      fontWeight: '600',
      color: palette.muted,
      includeFontPadding: false,
    },
    filterChipLabelActive: {
      color: palette.primary,
      fontWeight: '700',
    },
  });

  return {
    ...core,
    ...getTaskListStyles(palette, isDark, largeText),
    ...getTaskModalStyles(palette, isDark, largeText),
    ...getTaskEditorStyles(palette, largeText),
  };
}

export const tasksStyles = getTasksStyles(colors, false, false);
