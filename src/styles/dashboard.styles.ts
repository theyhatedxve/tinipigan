import { StyleSheet } from 'react-native';
import {
  colors,
  radius,
  scaleFontSize,
  spacing,
  typography,
  type ThemeColors,
} from './theme';

export function getDashboardStyles(palette: ThemeColors, largeText: boolean) {
  const size = (value: number) => scaleFontSize(value, largeText);

  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: palette.background,
    },
    container: {
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.md,
      paddingBottom: 32,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.xl,
    },
    title: {
      fontSize: size(32),
      fontWeight: '800',
      letterSpacing: -0.5,
      color: palette.text,
    },
    headerActionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm + 2,
    },
    headerIconBtn: {
      width: 48,
      height: 48,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerIconBtnPressed: {
      opacity: 0.78,
    },
    headerIconText: {
      fontSize: size(20),
      color: palette.primary,
      fontWeight: '600',
    },
    heroCard: {
      backgroundColor: '#2B0D4F',
      borderRadius: 24,
      padding: 22,
      marginBottom: spacing.xxl,
      overflow: 'hidden',
    },
    heroWaveOuter: {
      position: 'absolute',
      right: -36,
      top: -16,
      width: 170,
      height: 170,
      borderRadius: 85,
      borderWidth: 22,
      borderColor: 'rgba(157, 78, 221, 0.30)',
    },
    heroWaveInner: {
      position: 'absolute',
      right: -18,
      bottom: -64,
      width: 150,
      height: 150,
      borderRadius: 75,
      borderWidth: 16,
      borderColor: 'rgba(199, 125, 255, 0.22)',
    },
    heroEyebrow: {
      color: '#D8C7F0',
      fontSize: size(12),
      fontWeight: '700',
      letterSpacing: 1.2,
    },
    heroTitle: {
      color: '#FFFFFF',
      fontSize: size(27),
      fontWeight: '800',
      letterSpacing: -0.4,
      marginTop: spacing.sm,
    },
    heroSummary: {
      color: '#E5DAFA',
      fontSize: size(14),
      marginTop: spacing.sm,
    },
    heroCtaButton: {
      marginTop: spacing.lg + 2,
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      minHeight: 48,
      paddingHorizontal: 18,
      paddingVertical: 12,
      borderRadius: 14,
      backgroundColor: '#F3E8FF',
    },
    heroCtaPressed: {
      opacity: 0.88,
    },
    heroCtaLabel: {
      color: '#251A35',
      fontSize: size(14),
      fontWeight: '700',
    },
    heroCtaChevron: {
      color: '#6D28D9',
      fontSize: size(18),
      fontWeight: '600',
    },
    sectionTitle: {
      color: palette.text,
      fontSize: size(21),
      fontWeight: '800',
      letterSpacing: -0.2,
      marginBottom: spacing.md,
    },
    upNextList: {
      gap: spacing.md,
      marginBottom: spacing.xxl,
    },
    upNextCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md + 2,
      paddingHorizontal: spacing.md + 2,
      paddingVertical: spacing.md + 2,
      minHeight: 72,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
    },
    upNextCardPressed: {
      opacity: 0.84,
      borderColor: palette.primary,
    },
    upNextIconTile: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: palette.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    upNextIconText: {
      color: palette.primary,
      fontSize: size(20),
      fontWeight: '700',
    },
    upNextTextWrap: {
      flex: 1,
    },
    upNextTitle: {
      color: palette.text,
      fontSize: size(15),
      fontWeight: '700',
    },
    upNextSubtitle: {
      color: palette.muted,
      fontSize: size(13),
      marginTop: 2,
    },
    upNextChevron: {
      color: palette.muted,
      fontSize: size(20),
      fontWeight: '500',
    },
    emptyUpNextCard: {
      padding: spacing.lg,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
      marginBottom: spacing.xxl,
    },
    emptyUpNextText: {
      color: palette.muted,
      fontSize: size(14),
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: spacing.md + 2,
    },
  });
}

export const dashboardStyles = getDashboardStyles(colors, false);
