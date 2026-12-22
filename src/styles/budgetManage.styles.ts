import { StyleSheet } from 'react-native';
import { scaleFontSize, type ThemeColors } from './theme';

export function getBudgetManageStyles(
  palette: ThemeColors,
  largeText: boolean,
  isDark = false
) {
  const size = (value: number) => scaleFontSize(value, largeText);
  const insetBg = isDark ? '#1A1328' : '#F4F0FA';
  const chipIdleBg = isDark ? '#211932' : '#EFE8FA';
  const chipActiveBg = isDark ? '#3B285E' : '#2B0D4F';

  return StyleSheet.create({
    sheetOverlay: {
      flex: 1,
      backgroundColor: 'rgba(13, 9, 22, 0.56)',
      justifyContent: 'flex-end',
    },
    sheetCard: {
      backgroundColor: palette.surface,
      borderTopLeftRadius: 26,
      borderTopRightRadius: 26,
      borderWidth: 1,
      borderBottomWidth: 0,
      borderColor: palette.border,
      maxHeight: '88%',
      paddingBottom: 18,
      overflow: 'hidden',
    },
    sheetHandle: {
      width: 36,
      height: 4,
      borderRadius: 2,
      backgroundColor: palette.border,
      alignSelf: 'center',
      marginTop: 10,
      marginBottom: 4,
    },
    sheetHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 10,
      paddingBottom: 14,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: palette.border,
    },
    sheetTitle: {
      color: palette.text,
      fontSize: size(18),
      fontWeight: '800',
      letterSpacing: -0.3,
    },
    sheetCloseCircle: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: insetBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    accordionBody: {
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 20,
      gap: 14,
    },
    field: { gap: 6 },
    label: {
      fontSize: size(13),
      fontWeight: '600',
      color: palette.text,
    },
    input: {
      minHeight: 46,
      backgroundColor: insetBg,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 10,
      color: palette.text,
      fontSize: size(15),
    },
    choices: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    choice: {
      minHeight: 34,
      paddingHorizontal: 13,
      borderRadius: 999,
      backgroundColor: chipIdleBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    selected: {
      backgroundColor: chipActiveBg,
    },
    choiceLabel: {
      fontSize: size(13),
      fontWeight: '600',
      color: isDark ? '#C9B8E8' : '#53466B',
    },
    selectedLabel: {
      fontSize: size(13),
      fontWeight: '700',
      color: '#FFFFFF',
    },
    primaryBtn: {
      minHeight: 48,
      borderRadius: 12,
      backgroundColor: palette.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryBtnText: {
      color: palette.primaryText,
      fontSize: size(14),
      fontWeight: '700',
    },
    secondaryBtn: {
      minHeight: 46,
      borderRadius: 12,
      backgroundColor: chipIdleBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    secondaryBtnText: {
      color: palette.text,
      fontSize: size(14),
      fontWeight: '600',
    },
    muted: {
      fontSize: size(12),
      color: palette.muted,
    },
    envelopeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 14,
      paddingVertical: 14,
      gap: 12,
    },
    envAvatar: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: isDark ? '#2B1D47' : '#EFE7FC',
      alignItems: 'center',
      justifyContent: 'center',
    },
    envAvatarOver: { backgroundColor: isDark ? '#3B1822' : '#FEECEC' },
    envAvatarText: {
      color: palette.primary,
      fontSize: size(15),
      fontWeight: '800',
    },
    envAvatarTextOver: { color: palette.danger },
    envCenter: { flex: 1, gap: 5 },
    envelopeName: {
      fontSize: size(15),
      fontWeight: '700',
      color: palette.text,
      letterSpacing: -0.1,
    },
    progressTrack: {
      height: 4,
      borderRadius: 2,
      backgroundColor: isDark ? '#2A203E' : '#EAE2F7',
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 2,
      backgroundColor: palette.primary,
    },
    progressFillOver: {
      height: '100%',
      borderRadius: 2,
      backgroundColor: palette.danger,
    },
    envelopeSpentText: {
      fontSize: size(12),
      fontWeight: '500',
      color: palette.muted,
      fontVariant: ['tabular-nums'],
    },
    envRight: { alignItems: 'flex-end', gap: 1 },
    envelopeLeftText: {
      fontSize: size(14),
      fontWeight: '800',
      color: isDark ? '#6EE7B7' : '#1B6E36',
      fontVariant: ['tabular-nums'],
    },
    envelopeOverText: {
      fontSize: size(14),
      fontWeight: '800',
      color: palette.danger,
      fontVariant: ['tabular-nums'],
    },
    envRightCaption: {
      fontSize: size(11),
      fontWeight: '500',
      color: palette.muted,
    },
    emptyWrap: {
      paddingHorizontal: 20,
      paddingVertical: 28,
      alignItems: 'center',
      gap: 8,
    },
    emptyTitle: {
      color: palette.text,
      fontSize: size(16),
      fontWeight: '700',
    },
    emptyText: {
      fontSize: size(13),
      color: palette.muted,
      textAlign: 'center',
      lineHeight: size(19),
      maxWidth: 240,
    },
    pressed: { opacity: 0.68 },
    disabled: { opacity: 0.48 },
  });
}
