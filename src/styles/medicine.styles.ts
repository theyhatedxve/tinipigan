import { StyleSheet } from 'react-native';

import {
  radius,
  scaleFontSize,
  spacing,
  typography,
  type ThemeColors,
} from './theme';

export function getMedicineStyles(
  palette: ThemeColors,
  largeText: boolean,
  isDark = false
) {
  const size = (value: number) => scaleFontSize(value, largeText);
  const ctaPurple = '#7525D8';
  const heroBg = isDark ? '#201733' : '#F3ECFD';
  const heroBorder = isDark ? '#382759' : '#DDD1F3';
  const chipIdleBg = isDark ? '#211932' : '#F3EEF9';
  const chipActiveBg = isDark ? '#332154' : '#EADCFB';
  const dueBadgeBg = isDark ? '#3D2E10' : '#FCEBB6';
  const dueBadgeText = isDark ? '#F7D070' : '#7C4700';
  const takenBadgeBg = isDark ? '#143322' : '#D9FBE2';
  const takenBadgeText = isDark ? '#6EE7B7' : '#1B6E36';

  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: palette.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 20,
      paddingTop: 14,
      paddingBottom: 10,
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
    title: {
      color: palette.text,
      fontSize: size(28),
      fontWeight: '800',
      letterSpacing: -0.4,
      flex: 1,
    },
    subHeaderText: {
      color: palette.muted,
      fontSize: size(14),
      fontWeight: '500',
      marginTop: -6,
    },
    content: {
      paddingHorizontal: 20,
      paddingTop: 4,
      paddingBottom: 32,
      gap: 16,
    },
    heroCard: {
      backgroundColor: heroBg,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: heroBorder,
      padding: 20,
      gap: 8,
    },
    heroTitle: {
      color: palette.text,
      fontSize: size(24),
      fontWeight: '800',
      letterSpacing: -0.4,
    },
    heroSubtitle: {
      color: palette.muted,
      fontSize: size(15),
      fontWeight: '500',
    },
    dueBadge: {
      alignSelf: 'flex-start',
      backgroundColor: dueBadgeBg,
      paddingHorizontal: 16,
      paddingVertical: 7,
      borderRadius: 12,
      marginTop: 6,
    },
    dueBadgeText: {
      color: dueBadgeText,
      fontSize: size(13),
      fontWeight: '700',
    },
    takenBadge: {
      alignSelf: 'flex-start',
      backgroundColor: takenBadgeBg,
      paddingHorizontal: 18,
      paddingVertical: 7,
      borderRadius: 12,
      marginTop: 6,
    },
    takenBadgeText: {
      color: takenBadgeText,
      fontSize: size(13),
      fontWeight: '700',
    },
    doseCard: {
      backgroundColor: palette.surface,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: palette.border,
      paddingHorizontal: 16,
      paddingVertical: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    doseIconTile: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: palette.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    doseTextWrap: {
      flex: 1,
      gap: 3,
    },
    stockCard: {
      backgroundColor: palette.surface,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: palette.border,
      paddingHorizontal: 18,
      paddingVertical: 16,
      gap: 6,
    },
    stockRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 10,
    },
    stockName: {
      color: palette.muted,
      fontSize: size(15),
      fontWeight: '500',
      flexShrink: 1,
    },
    stockCount: {
      color: palette.text,
      fontSize: size(15),
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
    logSummaryCard: {
      backgroundColor: palette.surface,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: palette.border,
      padding: 20,
      gap: 14,
    },
    logMedName: {
      color: palette.text,
      fontSize: size(21),
      fontWeight: '800',
      letterSpacing: -0.3,
    },
    logRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    logRowDivided: {
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: palette.border,
    },
    logRowLabel: {
      color: palette.muted,
      fontSize: size(15),
      fontWeight: '500',
    },
    logRowValue: {
      color: palette.text,
      fontSize: size(15),
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
    noticeCard: {
      backgroundColor: heroBg,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: heroBorder,
      padding: 18,
      gap: 8,
    },
    noticeTitle: {
      color: palette.text,
      fontSize: size(17),
      fontWeight: '800',
    },
    noticeBody: {
      color: palette.muted,
      fontSize: size(15),
      lineHeight: size(22),
    },
    footerBar: {
      paddingHorizontal: 20,
      paddingTop: 10,
      paddingBottom: 18,
      gap: 10,
      backgroundColor: palette.background,
    },
    ctaButton: {
      minHeight: 54,
      borderRadius: 18,
      backgroundColor: ctaPurple,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 20,
    },
    ctaButtonLabel: {
      color: '#FFFFFF',
      fontSize: size(16),
      fontWeight: '700',
    },
    secondaryFullButton: {
      minHeight: 52,
      borderRadius: 18,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 20,
    },
    secondaryFullLabel: {
      color: palette.text,
      fontSize: size(16),
      fontWeight: '700',
    },
    collapsibleCard: {
      backgroundColor: palette.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: palette.border,
      overflow: 'hidden',
    },
    collapsibleHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 14,
    },
    collapsibleBody: {
      paddingHorizontal: 16,
      paddingBottom: 16,
      borderTopWidth: 1,
      borderTopColor: palette.border,
      paddingTop: 14,
      gap: 14,
    },
    section: {
      gap: 10,
    },
    sectionHeading: {
      color: palette.text,
      fontSize: size(20),
      fontWeight: '800',
      letterSpacing: -0.3,
    },
    group: {
      backgroundColor: palette.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: palette.border,
      paddingHorizontal: 16,
    },
    row: {
      paddingVertical: 14,
      gap: 4,
    },
    dividedRow: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
    },
    rowTop: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    rowTitle: {
      color: palette.text,
      fontSize: size(16),
      fontWeight: '700',
      flexShrink: 1,
    },
    muted: {
      color: palette.muted,
      fontSize: size(14),
    },
    label: {
      color: palette.text,
      fontSize: size(14),
      fontWeight: '700',
    },
    form: {
      gap: 14,
    },
    field: {
      gap: 6,
    },
    input: {
      minHeight: 50,
      color: palette.text,
      fontSize: size(15),
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: 16,
      paddingVertical: 12,
      paddingHorizontal: 16,
    },
    choices: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    choice: {
      minHeight: 42,
      justifyContent: 'center',
      borderRadius: 14,
      backgroundColor: chipIdleBg,
      paddingVertical: 8,
      paddingHorizontal: 14,
    },
    selected: {
      backgroundColor: chipActiveBg,
    },
    action: {
      minHeight: 42,
      justifyContent: 'center',
      alignSelf: 'flex-start',
      borderRadius: 14,
      backgroundColor: chipIdleBg,
      paddingHorizontal: 14,
    },
    primary: {
      minHeight: 48,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: ctaPurple,
      borderRadius: 16,
      paddingHorizontal: 18,
      paddingVertical: 12,
    },
    primaryLabel: {
      color: '#FFFFFF',
      fontSize: size(15),
      fontWeight: '700',
    },
    actionLabel: {
      color: palette.text,
      fontSize: size(14),
      fontWeight: '700',
    },
    selectedLabel: {
      color: palette.primary,
      fontSize: size(14),
      fontWeight: '700',
    },
    pressed: { opacity: 0.85 },
    disabled: { opacity: 0.5 },
    error: {
      color: palette.danger,
      fontSize: size(typography.body),
      fontWeight: '600',
    },
    warningText: {
      color: dueBadgeText,
      fontSize: size(16),
      fontWeight: '700',
    },
    warningBox: {
      backgroundColor: dueBadgeBg,
      borderWidth: 1,
      borderColor: palette.warning,
      borderRadius: 20,
      padding: 16,
      gap: 8,
    },
    scheduleBox: {
      marginTop: spacing.xs,
      paddingTop: spacing.xs,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
      gap: spacing.xs,
    },
  });
}
