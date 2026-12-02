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
  const ctaPurple = '#7525D8';
  const chipIdleBg = isDark ? '#211932' : '#F3EEF9';
  const chipActiveBg = isDark ? '#332154' : '#EADCFB';
  const emptyBg = isDark ? '#1E1630' : '#F4EFFC';

  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: palette.background,
    },
    screenContainer: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 18,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
      marginBottom: 18,
    },
    headerTextGroup: {
      flex: 1,
    },
    headerTitle: {
      fontSize: scaleFontSize(30, largeText),
      fontWeight: '800',
      color: palette.text,
      letterSpacing: -0.5,
    },
    headerSubtitle: {
      fontSize: scaleFontSize(14, largeText),
      color: palette.muted,
      marginTop: 2,
    },
    primaryAction: {
      minHeight: 46,
      paddingHorizontal: 18,
      borderRadius: 16,
      backgroundColor: ctaPurple,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryActionPressed: {
      opacity: 0.88,
    },
    primaryActionLabel: {
      color: '#FFFFFF',
      fontSize: scaleFontSize(15, largeText),
      fontWeight: '700',
    },
    filterRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 20,
    },
    filterChip: {
      minHeight: 42,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 14,
      backgroundColor: chipIdleBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    filterChipActive: {
      backgroundColor: chipActiveBg,
    },
    filterChipLabel: {
      fontSize: scaleFontSize(14, largeText),
      fontWeight: '600',
      color: palette.muted,
    },
    filterChipLabelActive: {
      color: palette.primary,
      fontWeight: '700',
    },
    listContent: {
      paddingBottom: spacing.xxxl,
    },
    sectionBlock: {
      marginBottom: 18,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    sectionHeading: {
      fontSize: scaleFontSize(20, largeText),
      fontWeight: '800',
      color: palette.text,
      letterSpacing: -0.3,
    },
    sectionDateLabel: {
      fontSize: scaleFontSize(14, largeText),
      fontWeight: '500',
      color: palette.muted,
    },
    card: {
      backgroundColor: palette.surface,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: palette.border,
      paddingHorizontal: 16,
      paddingVertical: 14,
      marginBottom: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    cardPressed: {
      opacity: 0.86,
    },
    cardIconTile: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: palette.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardTextWrap: {
      flex: 1,
      gap: 3,
    },
    cardTitle: {
      fontSize: scaleFontSize(16, largeText),
      fontWeight: '700',
      color: palette.text,
    },
    scheduleText: {
      fontSize: scaleFontSize(13, largeText),
      fontWeight: '500',
      color: palette.muted,
    },
    centerState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.xxl,
    },
    emptyCard: {
      backgroundColor: emptyBg,
      borderRadius: 24,
      paddingHorizontal: 24,
      paddingVertical: 32,
      alignItems: 'center',
      marginTop: 8,
    },
    emptyIconTile: {
      width: 56,
      height: 56,
      borderRadius: 16,
      backgroundColor: palette.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 14,
    },
    emptyTitle: {
      fontSize: scaleFontSize(20, largeText),
      fontWeight: '800',
      color: palette.text,
      textAlign: 'center',
    },
    emptyMessage: {
      fontSize: scaleFontSize(15, largeText),
      color: palette.muted,
      textAlign: 'center',
      lineHeight: scaleFontSize(22, largeText),
      marginTop: 6,
      maxWidth: 260,
    },
    emptyCtaButton: {
      minHeight: 46,
      paddingHorizontal: 22,
      borderRadius: 16,
      backgroundColor: ctaPurple,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 18,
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
      fontSize: scaleFontSize(typography.small, largeText),
      fontWeight: '600',
      color: palette.danger,
    },
    editorKeyboardWrap: {
      flex: 1,
    },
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
      fontSize: scaleFontSize(26, largeText),
      fontWeight: '800',
      color: palette.text,
      letterSpacing: -0.4,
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
      fontSize: scaleFontSize(14, largeText),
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
      fontSize: scaleFontSize(15, largeText),
      color: palette.text,
      backgroundColor: palette.background,
      marginBottom: 12,
    },
    descriptionInput: {
      minHeight: 88,
      textAlignVertical: 'top',
    },
    toggleRow: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
      gap: 12,
    },
    toggleLabelWrap: {
      flex: 1,
    },
    toggleTitle: {
      fontSize: scaleFontSize(15, largeText),
      fontWeight: '700',
      color: palette.text,
    },
    toggleHint: {
      fontSize: scaleFontSize(13, largeText),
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
      fontSize: scaleFontSize(13, largeText),
      fontWeight: '700',
      color: palette.primary,
    },
    rangeInputsRow: {
      flexDirection: 'row',
      gap: 10,
    },
    dateCol: {
      flex: 3,
    },
    timeCol: {
      flex: 2,
    },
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
    reminderOptionActive: {
      backgroundColor: chipActiveBg,
    },
    reminderOptionLabel: {
      fontSize: scaleFontSize(13, largeText),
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
      fontSize: scaleFontSize(16, largeText),
      fontWeight: '700',
    },
  });
}

export const calendarStyles = getCalendarStyles(colors, false, false);
