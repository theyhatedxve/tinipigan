import { StyleSheet } from 'react-native';
import { colors, typography } from './theme';

export const tabsStyles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    height: 66,
    paddingTop: 6,
    paddingBottom: 8,
  },
  tabBarLabel: {
    fontSize: typography.caption,
    fontWeight: '600',
  },
  tabIcon: {
    fontSize: 23,
    fontWeight: '700',
  },
});
