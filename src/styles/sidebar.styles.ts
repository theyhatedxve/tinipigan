import { StyleSheet } from 'react-native';
import { scaleFontSize, type ThemeColors } from './theme';

export function getSidebarStyles(
  palette: ThemeColors,
  largeText: boolean,
  isDark = false
) {
  const size = (value: number) => scaleFontSize(value, largeText);
  const activeBg = isDark ? '#2B1F45' : '#F2EBFC';
  const iconTileBg = isDark ? '#241B38' : '#F4F1FA';
  const badgeBg = isDark ? '#2A1F42' : '#EFE7FC';

  return StyleSheet.create({
    overlay: {
      flex: 1,
      flexDirection: 'row',
      backgroundColor: 'rgba(13, 9, 22, 0.56)',
    },
    backdrop: {
      flex: 1,
    },
    drawer: {
      width: 304,
      maxWidth: '84%',
      backgroundColor: isDark ? palette.background : '#FAF8FE',
      borderTopRightRadius: 26,
      borderBottomRightRadius: 26,
      borderRightWidth: 1,
      borderRightColor: palette.border,
      paddingHorizontal: 14,
      paddingTop: 10,
      paddingBottom: 14,
      justifyContent: 'space-between',
      overflow: 'hidden',
    },
    heroCard: {
      backgroundColor: palette.heroBg,
      borderRadius: 20,
      padding: 14,
      marginBottom: 14,
      overflow: 'hidden',
      gap: 14,
    },
    heroGlow: {
      position: 'absolute',
      right: -30,
      top: -30,
      width: 120,
      height: 120,
      borderRadius: 60,
      borderWidth: 16,
      borderColor: 'rgba(157, 78, 221, 0.28)',
    },
    heroTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    brandPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: 'rgba(255, 255, 255, 0.12)',
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 999,
    },
    brandPillText: {
      color: '#EAE2FA',
      fontSize: size(10),
      fontWeight: '700',
      letterSpacing: 0.7,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    heroIconBtn: {
      width: 32,
      height: 32,
      borderRadius: 10,
      backgroundColor: 'rgba(255, 255, 255, 0.12)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    profileRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
    },
    avatarCircle: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: 'rgba(255, 255, 255, 0.38)',
      overflow: 'hidden',
    },
    avatarImage: {
      width: '100%',
      height: '100%',
    },
    avatarInitials: {
      color: '#FFFFFF',
      fontSize: size(15),
      fontWeight: '800',
    },
    profileTextCol: {
      flex: 1,
    },
    profileName: {
      fontSize: size(16),
      fontWeight: '800',
      color: '#FFFFFF',
      letterSpacing: -0.2,
    },
    profileMeta: {
      fontSize: size(11),
      color: '#D5C6F0',
      fontWeight: '500',
      marginTop: 1,
    },
    scrollContent: {
      paddingBottom: 14,
      gap: 16,
    },
    sectionGroup: {
      gap: 3,
    },
    sectionEyebrow: {
      fontSize: size(10),
      fontWeight: '800',
      letterSpacing: 1.1,
      color: palette.muted,
      paddingHorizontal: 10,
      marginBottom: 4,
    },
    navItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 46,
      paddingHorizontal: 8,
      paddingVertical: 6,
      borderRadius: 14,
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
      gap: 10,
      flex: 1,
    },
    navIconTile: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: iconTileBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    navIconTileActive: {
      backgroundColor: palette.primary,
    },
    navLabel: {
      fontSize: size(14),
      fontWeight: '600',
      color: palette.text,
    },
    navLabelActive: {
      color: palette.primary,
      fontWeight: '800',
    },
    countBadge: {
      minWidth: 24,
      paddingHorizontal: 7,
      paddingVertical: 3,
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
      gap: 8,
    },
    footerGrid: {
      flexDirection: 'row',
      gap: 8,
    },
    footerUtilityBtn: {
      flex: 1,
      minHeight: 42,
      borderRadius: 12,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: 10,
    },
    footerUtilityText: {
      fontSize: size(13),
      fontWeight: '700',
      color: palette.text,
    },
    lockBtn: {
      minHeight: 44,
      borderRadius: 13,
      backgroundColor: isDark ? '#2B1F45' : '#EFE7FC',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingHorizontal: 12,
    },
    lockBtnText: {
      fontSize: size(14),
      fontWeight: '800',
      color: palette.primary,
    },
  });
}
