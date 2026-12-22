import { StyleSheet } from 'react-native';
import {
  colors,
  scaleFontSize,
  typography,
  type ThemeColors,
} from './theme';

export function getTabsStyles(
  palette: ThemeColors,
  largeText: boolean,
  bottomInset = 0
) {
  return StyleSheet.create({
    tabBar: {
      backgroundColor: palette.surface,
      borderTopWidth: 1,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: 30,
      marginHorizontal: 14,
      marginBottom: Math.max(bottomInset, 12) + 4,
      height: largeText ? 76 : 68,
      paddingTop: 6,
      paddingBottom: 6,
      paddingHorizontal: 6,
      shadowColor: palette.heroBg,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.12,
      shadowRadius: 14,
      elevation: 8,
    },
    tabItem: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    tabIconWrap: {
      width: 56,
      height: 32,
      marginBottom: 2,
    },
    tabBarLabel: {
      fontSize: scaleFontSize(typography.caption, largeText),
      fontWeight: '600',
      marginTop: 1,
    },
    tabIconPill: {
      width: 52,
      height: 30,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tabIconPillFocused: {
      backgroundColor: palette.primaryLight,
    },
    tabIcon: {
      fontSize: scaleFontSize(19, largeText),
      lineHeight: scaleFontSize(22, largeText),
      fontWeight: '700',
      textAlign: 'center',
      includeFontPadding: false,
    },
  });
}

export const tabsStyles = getTabsStyles(colors, false, 0);
