import { StyleSheet } from 'react-native';
import { getNoteEditorStyles } from './noteEditor.styles';
import { getNoteModalStyles } from './noteModals.styles';
import { colors, scaleFontSize, type ThemeColors } from './theme';

export function getNotesStyles(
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
    primaryActionPressed: {
      opacity: 0.82,
    },
    searchToolbarRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    searchRow: {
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
      fontSize: size(14),
      color: palette.text,
      paddingVertical: 6,
    },
    clearButton: {
      minHeight: 30,
      minWidth: 30,
      alignItems: 'center',
      justifyContent: 'center',
    },
    folderFilterScroll: {
      paddingBottom: 12,
      gap: 8,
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
    filterChipText: {
      fontSize: size(12),
      fontWeight: '600',
      color: palette.muted,
      includeFontPadding: false,
    },
    filterChipTextActive: {
      color: palette.primary,
      fontWeight: '700',
    },
    listContent: {
      paddingBottom: 24,
    },
    listSurface: {
      backgroundColor: palette.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: palette.border,
      overflow: 'hidden',
    },
    card: {
      paddingHorizontal: 16,
      paddingVertical: 14,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    cardDivider: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
    },
    cardPressed: {
      opacity: 0.72,
    },
    cardMain: {
      flex: 1,
      gap: 3,
    },
    cardTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    cardTitle: {
      fontSize: size(15),
      fontWeight: '700',
      color: palette.text,
      flexShrink: 1,
    },
    cardPreview: {
      fontSize: size(13),
      color: palette.muted,
      lineHeight: size(18),
    },
    cardMeta: {
      fontSize: size(12),
      fontWeight: '500',
      color: palette.muted,
      marginTop: 2,
    },
    moreIconBtn: {
      width: 32,
      height: 32,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });

  return {
    ...core,
    ...getNoteModalStyles(palette, isDark, largeText),
    ...getNoteEditorStyles(palette, isDark, largeText),
  };
}

export const notesStyles = getNotesStyles(colors, false, false);
