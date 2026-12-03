import { StyleSheet } from 'react-native';

import { scaleFontSize, type ThemeColors } from './theme';

export function getSettingsStyles(
  palette: ThemeColors,
  largeText: boolean,
  isDark = false
) {
  const size = (v: number) => scaleFontSize(v, largeText);
  const softBg = isDark ? '#1E1630' : '#F3EEF9';
  const inputBg = isDark ? '#1A1328' : '#F6F3FB';
  const dangerBg = isDark ? '#351420' : '#FFF1F2';
  const dangerText = isDark ? '#FB7185' : '#DC2626';
  const successBg = isDark ? '#122B1E' : '#ECFDF3';
  const successText = isDark ? '#4ADE80' : '#15803D';

  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: palette.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 18,
      paddingTop: 12,
      paddingBottom: 6,
    },
    backIconButton: {
      width: 44,
      height: 44,
      borderRadius: 15,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitleWrap: {
      flex: 1,
      gap: 2,
    },
    headerTitle: {
      color: palette.text,
      fontSize: size(26),
      fontWeight: '800',
      letterSpacing: -0.4,
    },
    headerSubtitle: {
      color: palette.muted,
      fontSize: size(12),
      fontWeight: '500',
    },
    tabScroll: {
      paddingHorizontal: 18,
      paddingTop: 8,
      paddingBottom: 12,
      gap: 8,
    },
    tabPill: {
      height: 38,
      paddingHorizontal: 14,
      borderRadius: 13,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
    },
    tabPillActive: {
      backgroundColor: palette.primaryLight,
      borderColor: palette.primary,
    },
    tabPillText: {
      color: palette.muted,
      fontSize: size(13),
      fontWeight: '700',
    },
    tabPillTextActive: {
      color: palette.primary,
    },
    scrollContent: {
      paddingHorizontal: 18,
      paddingTop: 4,
      paddingBottom: 40,
      gap: 14,
    },
    card: {
      backgroundColor: palette.surface,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: palette.border,
      padding: 18,
      gap: 14,
    },
    cardRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    cardDivider: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
      paddingTop: 14,
    },
    eyebrow: {
      color: palette.muted,
      fontSize: size(11),
      fontWeight: '800',
      letterSpacing: 0.7,
      textTransform: 'uppercase',
    },
    rowTitle: {
      color: palette.text,
      fontSize: size(15),
      fontWeight: '800',
    },
    rowSub: {
      color: palette.muted,
      fontSize: size(12),
      lineHeight: size(18),
      fontWeight: '500',
      marginTop: 2,
    },
    // Account
    avatarCircle: {
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: {
      color: '#FFFFFF',
      fontSize: size(20),
      fontWeight: '800',
    },
    avatarSwatchRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    avatarSwatch: {
      width: 34,
      height: 34,
      borderRadius: 17,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarSwatchActive: {
      borderWidth: 2.5,
      borderColor: palette.text,
    },
    previewCard: {
      backgroundColor: softBg,
      borderRadius: 18,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    localBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      alignSelf: 'flex-start',
      marginTop: 6,
    },
    localBadgeText: {
      color: palette.muted,
      fontSize: size(11),
      fontWeight: '700',
    },
    // Inputs & Chips
    input: {
      height: 46,
      borderRadius: 14,
      backgroundColor: inputBg,
      borderWidth: 1,
      borderColor: palette.border,
      paddingHorizontal: 14,
      color: palette.text,
      fontSize: size(14),
    },
    multilineInput: {
      minHeight: 120,
      borderRadius: 14,
      backgroundColor: inputBg,
      borderWidth: 1,
      borderColor: palette.border,
      paddingHorizontal: 14,
      paddingVertical: 12,
      color: palette.text,
      fontSize: size(13),
      textAlignVertical: 'top',
    },
    chipRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    chip: {
      height: 38,
      paddingHorizontal: 14,
      borderRadius: 12,
      backgroundColor: softBg,
      borderWidth: 1,
      borderColor: palette.border,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
    },
    chipActive: {
      backgroundColor: palette.primary,
      borderColor: palette.primary,
    },
    chipText: {
      color: palette.text,
      fontSize: size(13),
      fontWeight: '700',
    },
    chipTextActive: {
      color: '#FFFFFF',
    },
    accentDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
    },
    // Buttons
    primaryBtn: {
      height: 46,
      paddingHorizontal: 18,
      borderRadius: 14,
      backgroundColor: palette.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    primaryBtnText: {
      color: '#FFFFFF',
      fontSize: size(14),
      fontWeight: '700',
    },
    secondaryBtn: {
      height: 44,
      paddingHorizontal: 16,
      borderRadius: 14,
      backgroundColor: softBg,
      borderWidth: 1,
      borderColor: palette.border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    secondaryBtnText: {
      color: palette.text,
      fontSize: size(13),
      fontWeight: '700',
    },
    dangerBtn: {
      height: 46,
      paddingHorizontal: 18,
      borderRadius: 14,
      backgroundColor: dangerText,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    dangerBtnText: {
      color: '#FFFFFF',
      fontSize: size(14),
      fontWeight: '800',
    },
    recoveryCodeBox: {
      backgroundColor: successBg,
      borderRadius: 16,
      padding: 16,
      gap: 6,
      alignItems: 'center',
    },
    recoveryCodeValue: {
      color: successText,
      fontSize: size(19),
      fontWeight: '800',
      letterSpacing: 1.5,
    },
    versionPill: {
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: palette.primaryLight,
    },
    versionPillText: {
      color: palette.primary,
      fontSize: size(12),
      fontWeight: '800',
    },
    infoBanner: {
      backgroundColor: successBg,
      borderRadius: 14,
      padding: 12,
    },
    infoBannerText: {
      color: successText,
      fontSize: size(13),
      fontWeight: '600',
    },
    errorBanner: {
      backgroundColor: dangerBg,
      borderRadius: 14,
      padding: 12,
    },
    errorBannerText: {
      color: dangerText,
      fontSize: size(13),
      fontWeight: '600',
    },
    footerNote: {
      color: palette.muted,
      fontSize: size(12),
      textAlign: 'center',
      marginTop: 6,
    },
    // Modal
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(14, 8, 28, 0.56)',
      justifyContent: 'center',
      paddingHorizontal: 18,
    },
    modalCard: {
      backgroundColor: palette.surface,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: palette.border,
      padding: 20,
      gap: 14,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    modalTitle: {
      color: palette.text,
      fontSize: size(18),
      fontWeight: '800',
    },
    pressed: {
      opacity: 0.82,
    },
    disabled: {
      opacity: 0.5,
    },
    hubProfileCard: {
      backgroundColor: palette.surface,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: palette.border,
      padding: 18,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    hubMenuGroup: {
      backgroundColor: palette.surface,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: palette.border,
      overflow: 'hidden',
    },
    hubMenuRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 16,
      gap: 14,
    },
    hubMenuDivider: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
    },
    hubIconBox: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },
    hubTextCol: {
      flex: 1,
      gap: 3,
    },
    hubTitle: {
      color: palette.text,
      fontSize: size(16),
      fontWeight: '800',
    },
    hubSub: {
      color: palette.muted,
      fontSize: size(12),
      fontWeight: '500',
    },
  });
}
