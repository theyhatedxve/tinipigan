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
      borderTopColor: palette.border,
      height: largeText ? 72 : 66,
      paddingTop: 6,
      paddingBottom: 8,
    },
    tabBarLabel: {
      fontSize: scaleFontSize(typography.caption, largeText),
      fontWeight: '600',
    },
    tabIcon: {
      fontSize: scaleFontSize(23, largeText),
      fontWeight: '700',
    },
  });
}

export const tabsStyles = getTabsStyles(colors, false);
