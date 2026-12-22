import { StyleSheet } from 'react-native';
import { scaleFontSize, type ThemeColors } from './theme';

export function getTaskModalStyles(
  palette: ThemeColors,
  isDark: boolean,
  largeText: boolean
) {
  const size = (value: number) => scaleFontSize(value, largeText);
  const insetBg = isDark ? '#1A1328' : '#F6F2FC';
  const chipIdleBg = isDark ? '#211932' : '#F3EEF9';
  const chipActiveBg = isDark ? '#332154' : '#EADCFB';

  return StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(13, 9, 22, 0.55)',
      justifyContent: 'center',
      paddingHorizontal: 18,
      paddingVertical: 28,
    },
    modalCard: {
      backgroundColor: palette.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: palette.border,
      maxHeight: '90%',
      overflow: 'hidden',
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 18,
      paddingBottom: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: palette.border,
    },
    modalTitle: {
      color: palette.text,
      fontSize: size(18),
      fontWeight: '700',
      letterSpacing: -0.2,
    },
    modalBody: {
      paddingHorizontal: 20,
      paddingVertical: 16,
      gap: 14,
    },
    fieldGroup: {
      gap: 6,
    },
    fieldEyebrow: {
      color: palette.muted,
      fontSize: size(11),
      fontWeight: '700',
      letterSpacing: 0.6,
    },
    modalInput: {
      minHeight: 46,
      backgroundColor: insetBg,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 10,
      color: palette.text,
      fontSize: size(14),
    },
    modalTextarea: {
      minHeight: 76,
      textAlignVertical: 'top',
    },
    presetRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginTop: 4,
    },
    presetButton: {
      minHeight: 32,
      paddingHorizontal: 10,
      borderRadius: 8,
      backgroundColor: chipIdleBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    presetButtonLabel: {
      fontSize: size(12),
      fontWeight: '600',
      color: palette.primary,
    },
    twoColRow: {
      flexDirection: 'row',
      gap: 10,
      zIndex: 30,
      position: 'relative',
    },
    twoColItem: {
      flex: 1,
      gap: 6,
      position: 'relative',
      zIndex: 30,
    },
    dropdownTrigger: {
      minHeight: 46,
      backgroundColor: insetBg,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: 12,
      paddingHorizontal: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 6,
    },
    dropdownTriggerOpen: {
      borderColor: palette.primary,
    },
    dropdownValueText: {
      fontSize: size(14),
      fontWeight: '600',
      color: palette.text,
      flexShrink: 1,
    },
    dropdownMenu: {
      position: 'absolute',
      bottom: 52,
      left: 0,
      right: 0,
      zIndex: 100,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: 12,
      padding: 4,
      gap: 2,
      elevation: 10,
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.16,
      shadowRadius: 12,
    },
    dropdownOption: {
      minHeight: 38,
      paddingHorizontal: 10,
      borderRadius: 8,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    dropdownOptionActive: {
      backgroundColor: chipActiveBg,
    },
    dropdownOptionText: {
      fontSize: size(13),
      fontWeight: '600',
      color: palette.text,
    },
    dropdownOptionTextActive: {
      color: palette.primary,
      fontWeight: '700',
    },
    modalFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 10,
      paddingHorizontal: 20,
      paddingVertical: 14,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
    },
    secondaryBtn: {
      minHeight: 44,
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
      fontSize: size(14),
      fontWeight: '600',
    },
    primaryBtn: {
      minHeight: 44,
      paddingHorizontal: 20,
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
    dangerTextBtn: {
      minHeight: 44,
      paddingHorizontal: 10,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 'auto',
    },
    dangerTextLabel: {
      color: palette.danger,
      fontSize: size(13),
      fontWeight: '700',
    },
  });
}
