import { StyleSheet } from 'react-native';
import { scaleFontSize, type ThemeColors } from './theme';

export function getSidebarStyles(
  palette: ThemeColors,
  largeText: boolean,
  isDark = false
) {
  const size = (value: number) => scaleFontSize(value, largeText);
  const activeBg = isDark ? '#2B1F45' : '#EFE7FC';
  const badgeBg = isDark ? '#251B3B' : '#EFE7FC';

  return StyleSheet.create({
    overlay: {
      flex: 1,
      flexDirection: 'row',
      backgroundColor: 'rgba(13, 9, 22, 0.48)',
    },
    backdrop: {
      flex: 1,
    },
    drawer: {
      width: 286,
      maxWidth: '82%',
      backgroundColor: palette.surface,
      borderRightWidth: 1,
      borderRightColor: palette.border,
      paddingHorizontal: 14,
      paddingTop: 12,
      paddingBottom: 16,
      justifyContent: 'space-between',
    },
    topHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 6,
      paddingBottom: 14,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
      marginBottom: 14,
    },
    brandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      flex: 1,
    },
    brandIconWrap: {
      width: 36,
      height: 36,
      borderRadius: 10,
      overflow: 'hidden',
      backgroundColor: '#FFFFFF',
    },
    brandIcon: {
      width: '100%',
      height: '100%',
    },
    brandTitle: {
      fontSize: size(17),
      fontWeight: '800',
      color: palette.text,
      letterSpacing: -0.2,
    },
    brandSubtitle: {
      fontSize: size(11),
      color: palette.muted,
      fontWeight: '500',
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    smallIconBtn: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    scrollContent: {
      paddingBottom: 16,
      gap: 16,
    },
    sectionGroup: {
      gap: 4,
    },
    sectionEyebrow: {
      fontSize: size(11),
      fontWeight: '700',
      letterSpacing: 0.9,
      color: palette.muted,
      paddingHorizontal: 10,
      marginBottom: 4,
    },
    navItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 44,
      paddingHorizontal: 10,
      paddingVertical: 9,
      borderRadius: 12,
      gap: 10,
    },
    navItemActive: {
      backgroundColor: activeBg,
    },
    navItemPressed: {
      opacity: 0.78,
    },
    navItemLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
      flex: 1,
    },
    navLabel: {
      fontSize: size(15),
      fontWeight: '600',
      color: palette.text,
    },
    navLabelActive: {
      color: palette.primary,
      fontWeight: '700',
    },
    countBadge: {
      minWidth: 24,
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 999,
      backgroundColor: badgeBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    countBadgeText: {
      fontSize: size(11),
      fontWeight: '700',
      color: palette.primary,
      fontVariant: ['tabular-nums'],
    },
    footer: {
      borderTopWidth: 1,
      borderTopColor: palette.border,
      paddingTop: 10,
      gap: 4,
    },
  });
}
