import { StyleSheet } from 'react-native';

import {
  scaleFontSize,
  typography,
  type ThemeColors,
} from './theme';

export function getVaultStyles(
  palette: ThemeColors,
  largeText: boolean,
  isDark = false
) {
  const size = (value: number) => scaleFontSize(value, largeText);
  const ctaPurple = palette.ctaPrimary;
  const insetBg = isDark ? '#1A1328' : '#F6F2FC';
  const chipIdleBg = isDark ? '#211932' : '#F3EEF9';
  const chipActiveBg = isDark ? '#332154' : '#EADCFB';
  const modalBg = palette.surface;

  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: palette.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      paddingHorizontal: 18,
      paddingTop: 14,
      paddingBottom: 8,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      flex: 1,
    },
    backIconButton: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    addIconButton: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: ctaPurple,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      color: palette.text,
      fontSize: size(26),
      fontWeight: '800',
      letterSpacing: -0.4,
    },
    subHeaderText: {
      color: palette.muted,
      fontSize: size(13),
      fontWeight: '500',
      paddingHorizontal: 18,
      marginBottom: 12,
    },
    toolbarRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 18,
      marginBottom: 10,
    },
    viewToggleWrap: {
      flexDirection: 'row',
      backgroundColor: chipIdleBg,
      borderRadius: 12,
      padding: 3,
      gap: 2,
    },
    viewToggleBtn: {
      width: 38,
      height: 36,
      borderRadius: 9,
      alignItems: 'center',
      justifyContent: 'center',
    },
    viewToggleBtnActive: {
      backgroundColor: palette.surface,
    },
    searchBox: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: 14,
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
    tagsScroll: {
      paddingHorizontal: 18,
      paddingBottom: 12,
      gap: 8,
    },
    tagChip: {
      minHeight: 36,
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: chipIdleBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tagChipActive: {
      backgroundColor: chipActiveBg,
    },
    tagChipText: {
      fontSize: size(13),
      fontWeight: '600',
      color: palette.muted,
      textAlign: 'center',
      includeFontPadding: false,
    },
    tagChipTextActive: {
      color: palette.primary,
      fontWeight: '700',
    },
    folderChip: {
      height: 46,
      paddingHorizontal: 14,
      borderRadius: 12,
      backgroundColor: insetBg,
      borderWidth: 1,
      borderColor: palette.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    folderChipActive: {
      backgroundColor: chipActiveBg,
      borderColor: palette.primary,
    },
    content: {
      paddingHorizontal: 18,
      paddingBottom: 36,
      gap: 12,
    },

    // List View Card
    listCard: {
      backgroundColor: palette.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: palette.border,
      padding: 14,
      gap: 10,
    },
    listCardTop: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    avatarTile: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: palette.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarLetter: {
      fontSize: size(16),
      fontWeight: '800',
      color: palette.primary,
    },
    cardTextWrap: {
      flex: 1,
      gap: 2,
    },
    cardTitle: {
      color: palette.text,
      fontSize: size(15),
      fontWeight: '700',
    },
    cardSubtitle: {
      color: palette.muted,
      fontSize: size(13),
    },
    cardNotesPreview: {
      color: palette.muted,
      fontSize: size(12),
      lineHeight: size(17),
    },
    cardBottomBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 8,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
      gap: 8,
    },
    maskedDots: {
      color: palette.muted,
      fontSize: size(13),
      letterSpacing: 1.5,
      fontWeight: '600',
    },
    iconActionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    smallActionBtn: {
      width: 34,
      height: 34,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    smallActionBtnActive: {
      backgroundColor: chipActiveBg,
    },

    // Box (Grid) View
    gridWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: 12,
    },
    gridCard: {
      width: '48%',
      backgroundColor: palette.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: palette.border,
      padding: 14,
      gap: 8,
      justifyContent: 'space-between',
    },
    gridTopRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 6,
    },
    gridTagText: {
      fontSize: size(11),
      color: palette.muted,
      fontWeight: '600',
      flexShrink: 1,
      textAlign: 'right',
    },
    gridActionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 8,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
    },

    // Empty & Banners
    emptyCard: {
      backgroundColor: insetBg,
      borderRadius: 22,
      padding: 28,
      alignItems: 'center',
      gap: 10,
      marginTop: 8,
    },
    emptyTitle: {
      color: palette.text,
      fontSize: size(18),
      fontWeight: '800',
      textAlign: 'center',
    },
    emptyBody: {
      color: palette.muted,
      fontSize: size(14),
      textAlign: 'center',
      lineHeight: size(20),
    },
    infoBanner: {
      backgroundColor: palette.primaryLight,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    infoBannerText: {
      color: palette.text,
      fontSize: size(13),
      fontWeight: '600',
    },
    error: {
      color: palette.danger,
      fontSize: size(typography.small),
      fontWeight: '600',
    },

    // Modals (Add/Edit, Preview, Move to Folder)
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(13, 9, 22, 0.55)',
      justifyContent: 'center',
      paddingHorizontal: 18,
      paddingVertical: 28,
    },
    modalCard: {
      backgroundColor: modalBg,
      borderRadius: 24,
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
      fontSize: size(19),
      fontWeight: '800',
      letterSpacing: -0.3,
    },
    modalSubtitle: {
      color: palette.muted,
      fontSize: size(12),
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
      letterSpacing: 0.7,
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
      minHeight: 82,
      textAlignVertical: 'top',
    },
    passwordRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: insetBg,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: 12,
      paddingHorizontal: 12,
      minHeight: 46,
      gap: 6,
    },
    passwordInput: {
      flex: 1,
      color: palette.text,
      fontSize: size(14),
      paddingVertical: 8,
    },
    folderFavRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 10,
    },
    folderPickerWrap: {
      flex: 1,
      gap: 6,
    },
    favToggleBox: {
      width: 46,
      height: 46,
      borderRadius: 12,
      backgroundColor: insetBg,
      borderWidth: 1,
      borderColor: palette.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    favToggleBoxActive: {
      backgroundColor: chipActiveBg,
      borderColor: palette.primary,
    },
    chipsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    modalFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 10,
      paddingHorizontal: 20,
      paddingVertical: 14,
      borderTopWidth: 1,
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
      fontWeight: '700',
    },
    primaryBtn: {
      minHeight: 44,
      paddingHorizontal: 18,
      borderRadius: 12,
      backgroundColor: ctaPurple,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryBtnText: {
      color: '#FFFFFF',
      fontSize: size(14),
      fontWeight: '700',
    },
    dangerTextBtn: {
      minHeight: 44,
      paddingHorizontal: 12,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 'auto',
    },
    dangerTextLabel: {
      color: palette.danger,
      fontSize: size(13),
      fontWeight: '700',
    },

    // Preview Modal Details Grid
    previewProfileRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    previewGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 14,
    },
    previewCell: {
      width: '46%',
      gap: 4,
    },
    previewValue: {
      color: palette.text,
      fontSize: size(14),
      fontWeight: '600',
    },
    previewNotesBox: {
      backgroundColor: insetBg,
      borderRadius: 12,
      padding: 12,
    },
    previewNotesText: {
      color: palette.text,
      fontSize: size(13),
      lineHeight: size(19),
    },
    reauthBox: {
      backgroundColor: insetBg,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: palette.primary,
      padding: 12,
      gap: 10,
    },

    // Move to Folder Modal
    folderOptionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
      paddingVertical: 13,
      borderRadius: 14,
      backgroundColor: insetBg,
      gap: 10,
    },
    folderOptionRowActive: {
      backgroundColor: chipActiveBg,
    },
    folderOptionLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      flex: 1,
    },
    folderOptionLabel: {
      color: palette.text,
      fontSize: size(14),
      fontWeight: '600',
    },
    folderOptionLabelActive: {
      color: palette.primary,
      fontWeight: '700',
    },
    pressed: { opacity: 0.84 },
    disabled: { opacity: 0.5 },
  });
}
