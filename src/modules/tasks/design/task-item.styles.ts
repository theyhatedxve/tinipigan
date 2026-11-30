import { StyleSheet } from 'react-native';

import { colors, radius, spacing } from '../../../shared/design/theme';

export const taskItemStyles = StyleSheet.create({
  container: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
  },
  taskArea: {
    flex: 1,
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  checked: {
    backgroundColor: colors.primary,
  },
  checkmark: {
    color: colors.primaryText,
    fontWeight: '800',
  },
  title: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    color: colors.muted,
  },
  deleteButton: {
    width: 48,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteText: {
    fontSize: 18,
    color: colors.muted,
  },
});
