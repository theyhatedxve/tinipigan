import { Platform, StyleSheet } from 'react-native';

import { scaleFontSize, type ThemeColors } from './theme';

export function getPasswordGeneratorStyles(
  palette: ThemeColors,
  isDark: boolean,
  largeText: boolean
) {
  const size = (v: number) => scaleFontSize(v, largeText);
  const purple = '#7525D8';
  const softBg = isDark ? '#1E1630' : '#F3EEF9';
  const trackBg = isDark ? '#2B1F42' : '#E9E2F5';
  const copyBg = isDark ? '#7525D8' : '#1E1133';
  const monoFont = Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: 'monospace',
  });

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
      paddingBottom: 8,
    },
    backBtn: {
      width: 44,
      height: 44,
      borderRadius: 15,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerText: {
      flex: 1,
      gap: 2,
    },
    title: {
      color: palette.text,
      fontSize: size(24),
      fontWeight: '800',
      letterSpacing: -0.4,
    },
    subtitle: {
      color: palette.muted,
      fontSize: size(12),
      fontWeight: '500',
    },
    scrollContent: {
      paddingHorizontal: 18,
      paddingTop: 10,
      paddingBottom: 36,
      gap: 16,
    },
    // Output Card
    outputCard: {
      backgroundColor: palette.surface,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: palette.border,
      padding: 20,
      gap: 18,
    },
    outputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    passwordText: {
      flex: 1,
      color: palette.text,
      fontSize: size(20),
      fontWeight: '700',
      fontFamily: monoFont,
      letterSpacing: 0.6,
      lineHeight: size(28),
    },
    outputActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    regenBtn: {
      width: 42,
      height: 42,
      borderRadius: 13,
      backgroundColor: softBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    copyBtn: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: copyBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    copyBtnCopied: {
      backgroundColor: isDark ? '#15803D' : '#16A34A',
    },
    strengthRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    strengthTrack: {
      flex: 1,
      height: 6,
      borderRadius: 3,
      backgroundColor: trackBg,
      overflow: 'hidden',
    },
    strengthFill: {
      height: '100%',
      borderRadius: 3,
    },
    strengthLabel: {
      fontSize: size(12),
      fontWeight: '800',
      minWidth: 66,
      textAlign: 'right',
    },
    // Controls Card
    controlsCard: {
      backgroundColor: palette.surface,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: palette.border,
      padding: 20,
      gap: 18,
    },
    lengthHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    lengthLabel: {
      color: palette.muted,
      fontSize: size(14),
      fontWeight: '600',
    },
    lengthValue: {
      color: palette.text,
      fontSize: size(18),
      fontWeight: '800',
      fontVariant: ['tabular-nums'],
    },
    sliderWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    stepBtn: {
      width: 34,
      height: 34,
      borderRadius: 11,
      backgroundColor: softBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sliderTrackTouch: {
      flex: 1,
      height: 32,
      justifyContent: 'center',
    },
    sliderTrack: {
      height: 6,
      borderRadius: 3,
      backgroundColor: trackBg,
      overflow: 'visible',
      justifyContent: 'center',
    },
    sliderFill: {
      height: 6,
      borderRadius: 3,
      backgroundColor: purple,
    },
    sliderThumb: {
      position: 'absolute',
      width: 22,
      height: 22,
      borderRadius: 11,
      backgroundColor: purple,
      borderWidth: 3,
      borderColor: palette.surface,
      marginLeft: -11,
      shadowColor: '#34115A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.28,
      shadowRadius: 4,
      elevation: 4,
    },
    presetRow: {
      flexDirection: 'row',
      gap: 8,
    },
    presetPill: {
      flex: 1,
      height: 34,
      borderRadius: 10,
      backgroundColor: softBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    presetPillActive: {
      backgroundColor: isDark ? '#322052' : '#EADCFB',
      borderWidth: 1,
      borderColor: purple,
    },
    presetText: {
      color: palette.muted,
      fontSize: size(12),
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
    presetTextActive: {
      color: palette.primary,
    },
    togglesGroup: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
    },
    toggleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 14,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: palette.border,
    },
    toggleLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    toggleTitle: {
      color: palette.text,
      fontSize: size(15),
      fontWeight: '700',
    },
    toggleHint: {
      color: palette.muted,
      fontSize: size(13),
      fontFamily: monoFont,
    },
    useBtn: {
      height: 50,
      borderRadius: 16,
      backgroundColor: palette.surface,
      borderWidth: 1.5,
      borderColor: palette.border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    useBtnText: {
      color: palette.text,
      fontSize: size(15),
      fontWeight: '700',
    },
    errorBanner: {
      backgroundColor: isDark ? '#351420' : '#FFF1F2',
      borderRadius: 14,
      padding: 12,
    },
    errorText: {
      color: isDark ? '#FB7185' : '#BE123C',
      fontSize: size(13),
      fontWeight: '600',
    },
    pressed: {
      opacity: 0.82,
    },
  });
}
