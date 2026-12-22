import { Platform, StyleSheet } from 'react-native';

import { scaleFontSize, type ThemeColors } from './theme';

export function getPasswordGeneratorStyles(
  palette: ThemeColors,
  isDark: boolean,
  largeText: boolean
) {
  const size = (v: number) => scaleFontSize(v, largeText);
  const purple = palette.ctaPrimary;
  const softBg = isDark ? '#1E1630' : '#F3EEF9';
  const trackBg = isDark ? '#2B1F42' : '#E9E2F5';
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
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 36,
      gap: 16,
    },
    // Deep Purple Password Hero
    heroCard: {
      backgroundColor: palette.heroBg,
      borderRadius: 26,
      padding: 18,
      overflow: 'hidden',
      gap: 16,
    },
    heroWaveOuter: {
      position: 'absolute',
      right: -46,
      top: -42,
      width: 190,
      height: 190,
      borderRadius: 95,
      borderWidth: 22,
      borderColor: palette.heroWave,
    },
    heroWaveInner: {
      position: 'absolute',
      left: -48,
      bottom: -74,
      width: 150,
      height: 150,
      borderRadius: 75,
      borderWidth: 16,
      borderColor: 'rgba(199, 125, 255, 0.16)',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 13,
      backgroundColor: 'rgba(255, 255, 255, 0.13)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.16)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerText: {
      flex: 1,
      gap: 2,
    },
    title: {
      color: '#FFFFFF',
      fontSize: size(22),
      fontWeight: '800',
      letterSpacing: -0.4,
    },
    subtitle: {
      color: '#D5C6F0',
      fontSize: size(12),
      fontWeight: '500',
    },
    outputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.16)',
      borderRadius: 18,
      paddingHorizontal: 14,
      paddingVertical: 14,
      gap: 10,
    },
    passwordText: {
      flex: 1,
      color: '#FFFFFF',
      fontSize: size(19),
      fontWeight: '700',
      fontFamily: monoFont,
      letterSpacing: 0.7,
      lineHeight: size(27),
    },
    outputActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    regenBtn: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: 'rgba(255, 255, 255, 0.14)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.18)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    copyBtn: {
      width: 42,
      height: 40,
      borderRadius: 12,
      backgroundColor: purple,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.24)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    copyBtnCopied: {
      backgroundColor: '#16A34A',
    },
    strengthRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    strengthTrack: {
      flex: 1,
      height: 7,
      borderRadius: 4,
      backgroundColor: 'rgba(255, 255, 255, 0.16)',
      overflow: 'hidden',
    },
    strengthFill: {
      height: '100%',
      borderRadius: 4,
    },
    strengthLabel: {
      fontSize: size(12),
      fontWeight: '800',
      minWidth: 70,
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
      color: palette.text,
      fontSize: size(15),
      fontWeight: '800',
    },
    lengthBadge: {
      backgroundColor: softBg,
      paddingHorizontal: 11,
      paddingVertical: 4,
      borderRadius: 999,
    },
    lengthValue: {
      color: palette.primary,
      fontSize: size(14),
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
    toggleHintPill: {
      backgroundColor: softBg,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 7,
    },
    toggleHint: {
      color: palette.primary,
      fontSize: size(12),
      fontWeight: '700',
      fontFamily: monoFont,
    },
    useBtn: {
      height: 52,
      borderRadius: 16,
      backgroundColor: purple,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    useBtnText: {
      color: '#FFFFFF',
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
