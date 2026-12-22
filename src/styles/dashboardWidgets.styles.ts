import { StyleSheet } from 'react-native';
import { scaleFontSize, type ThemeColors } from './theme';

export function getDashboardWidgetStyles(
  palette: ThemeColors,
  largeText: boolean,
  isDark = false
) {
  const size = (value: number) => scaleFontSize(value, largeText);
  const trackBg = isDark ? '#2D2246' : '#ECE4F8';

  return StyleSheet.create({
    // Status Dots
    statusDotOverdue: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: '#DC2626',
    },
    statusDotSoon: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: '#D97706',
    },
    statusDotNormal: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: palette.primary,
    },
    checkDotReady: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: '#16A34A',
    },
    checkDotPending: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: '#D97706',
    },

    // World Clocks
    clockLeft: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 6,
      flex: 1,
    },
    clockLocalLabel: {
      fontSize: size(12),
      fontWeight: '500',
      color: palette.muted,
    },
    clockRight: {
      alignItems: 'flex-end',
      gap: 1,
    },
    clockTime: {
      fontSize: size(16),
      fontWeight: '700',
      color: palette.text,
      fontVariant: ['tabular-nums'],
    },
    addCityButton: {
      alignSelf: 'flex-start',
      paddingTop: 2,
      paddingBottom: 2,
    },
    addCityText: {
      fontSize: size(13),
      fontWeight: '600',
      color: palette.primary,
    },
    cityPickerWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    cityChip: {
      backgroundColor: palette.primaryLight,
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: 999,
    },
    cityChipText: {
      fontSize: size(12),
      fontWeight: '600',
      color: palette.primary,
    },

    // Vault Protection
    protectionSummaryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 14,
    },
    protectionStatusText: {
      fontSize: size(13),
      fontWeight: '600',
      color: palette.text,
      fontVariant: ['tabular-nums'],
    },
    protectionTrack: {
      flex: 1,
      height: 6,
      borderRadius: 3,
      backgroundColor: trackBg,
      overflow: 'hidden',
    },
    protectionFill: {
      height: '100%',
      borderRadius: 3,
      backgroundColor: palette.primary,
    },
    backupCta: {
      minHeight: 46,
      borderRadius: 12,
      backgroundColor: palette.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    backupCtaLabel: {
      color: palette.primaryText,
      fontSize: size(14),
      fontWeight: '700',
    },
  });
}
