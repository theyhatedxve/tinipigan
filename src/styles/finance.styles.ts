import { StyleSheet } from 'react-native';
import {
  radius,
  scaleFontSize,
  spacing,
  typography,
  type ThemeColors,
} from './theme';

export function getFinanceStyles(
  palette: ThemeColors,
  largeText: boolean,
  isDark = false
) {
  const size = (value: number) => scaleFontSize(value, largeText);
  const ctaPurple = '#7525D8';
  const heroBg = isDark ? '#2D1052' : '#34115A';
  const chipIdleBg = isDark ? '#211932' : '#F3EEF9';
  const chipActiveBg = isDark ? '#332154' : '#EADCFB';
  const trackBg = isDark ? '#2D2246' : '#EBE3F8';
  const amberBg = isDark ? '#3B2D12' : '#FCEBB6';
  const amberBorder = isDark ? '#8C6718' : '#DFB247';
  const amberTitle = isDark ? '#F7D070' : '#7C4700';
  const amberBody = isDark ? '#F2D99A' : '#6A3F06';
  const overRed = isDark ? '#F87171' : '#C81E1E';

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
      marginBottom: 4,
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
      paddingHorizontal: 22,
      paddingVertical: 22,
      gap: 6,
    },
    heroEyebrow: {
      color: '#D8C7F2',
      fontSize: size(13),
      fontWeight: '600',
    },
    heroAmount: {
      color: '#FFFFFF',
      fontSize: size(34),
      fontWeight: '800',
      letterSpacing: -0.6,
      fontVariant: ['tabular-nums'],
    },
    heroSubtitle: {
      color: '#D8C7F2',
      fontSize: size(14),
      fontWeight: '500',
      marginTop: 2,
    },
    successCard: {
      backgroundColor: palette.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: palette.border,
      paddingHorizontal: 18,
      paddingVertical: 14,
      gap: 4,
    },
    successTitle: {
      color: palette.success,
      fontSize: size(16),
      fontWeight: '700',
    },
    envelopeCard: {
      backgroundColor: palette.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: palette.border,
      paddingHorizontal: 18,
      paddingVertical: 16,
      gap: 10,
    },
    envelopeTopRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 8,
    },
    envelopeName: {
      color: palette.text,
      fontSize: size(17),
      fontWeight: '700',
      flexShrink: 1,
    },
    envelopeLeftText: {
      color: palette.primary,
      fontSize: size(14),
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
    envelopeOverText: {
      color: overRed,
      fontSize: size(14),
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
    progressTrack: {
      height: 8,
      borderRadius: 4,
      backgroundColor: trackBg,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 4,
      backgroundColor: ctaPurple,
    },
    progressFillOver: {
      height: '100%',
      borderRadius: 4,
      backgroundColor: overRed,
    },
    envelopeSpentText: {
      color: palette.muted,
      fontSize: size(13),
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
    reviewCard: {
      backgroundColor: palette.surface,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: palette.border,
      padding: 20,
      gap: 14,
    },
    reviewAmount: {
      color: palette.text,
      fontSize: size(32),
      fontWeight: '800',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.5,
    },
    reviewRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: palette.border,
      gap: 12,
    },
    reviewRowLabel: {
      color: palette.muted,
      fontSize: size(15),
      fontWeight: '500',
    },
    reviewRowValue: {
      color: palette.text,
      fontSize: size(15),
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
    overspendBanner: {
      backgroundColor: amberBg,
      borderWidth: 1,
      borderColor: amberBorder,
      borderRadius: 20,
      padding: 18,
      gap: 8,
    },
    overspendBannerTitle: {
      color: amberTitle,
      fontSize: size(18),
      fontWeight: '800',
    },
    overspendBannerBody: {
      color: amberBody,
      fontSize: size(15),
      lineHeight: size(22),
      fontWeight: '500',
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
    section: {
      gap: 10,
    },
    sectionHeading: {
      color: palette.text,
      fontSize: size(20),
      fontWeight: '800',
      letterSpacing: -0.3,
    },
    sectionBar: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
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
    amount: {
      color: palette.text,
      fontSize: size(16),
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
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
      minHeight: 52,
      color: palette.text,
      fontSize: size(16),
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
    primary: {
      minHeight: 50,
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
    pressed: {
      opacity: 0.85,
    },
    disabled: {
      opacity: 0.5,
    },
    error: {
      color: palette.danger,
      fontSize: size(typography.body),
      fontWeight: '600',
    },
    warningBox: {
      backgroundColor: amberBg,
      borderWidth: 1,
      borderColor: amberBorder,
      borderRadius: radius.md,
      padding: spacing.md,
      gap: spacing.sm,
    },
    warningTitle: {
      color: amberTitle,
      fontSize: size(typography.cardTitle),
      fontWeight: '700',
    },
    dangerAmount: {
      color: overRed,
      fontSize: size(typography.cardTitle),
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
    dangerAction: {
      minHeight: 48,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: palette.surface,
      borderColor: palette.danger,
      borderWidth: 1,
      borderRadius: radius.md,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
    },
  });
}
