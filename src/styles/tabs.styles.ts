import { StyleSheet } from 'react-native';
import {
  colors,
  scaleFontSize,
  typography,
  type ThemeColors,
} from './theme';

export function getTabsStyles(palette: ThemeColors, largeText: boolean) {
  return StyleSheet.create({
    tabBar: {
      backgroundColor: palette.surface,
      borderTopWidth: 1,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: 28,
      marginHorizontal: 14,
      marginBottom: 10,
      height: largeText ? 74 : 68,
      paddingTop: 8,
      paddingBottom: 8,
      elevation: 0,
    },
    tabBarLabel: {
      fontSize: scaleFontSize(typography.caption, largeText),
      fontWeight: '600',
      marginTop: 2,
    },
    tabIconPill: {
      paddingHorizontal: 14,
      paddingVertical: 3,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tabIconPillFocused: {
      backgroundColor: palette.primaryLight,
    },
    tabIcon: {
      fontSize: scaleFontSize(20, largeText),
      fontWeight: '700',
    },
  });
}

export const tabsStyles = getTabsStyles(colors, false);
