import { StyleSheet } from 'react-native';

import {
  colors,
  radius,
  spacing,
  typography,
} from '../../../shared/design/theme';

export const dashboardStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: spacing.xl,
    paddingTop: spacing.xxxl,
    paddingBottom: 40,
  },
  header: {
    marginBottom: spacing.xxl,
  },
  eyebrow: {
    fontSize: typography.caption,
    fontWeight: '700',
    letterSpacing: 2,
    color: colors.primary,
    marginBottom: 10,
  },
  title: {
    fontSize: typography.title,
    fontWeight: '800',
    color: colors.text,
  },
  subtitle: {
    fontSize: typography.body,
    color: colors.muted,
    marginTop: spacing.sm,
  },
  welcomeCard: {
    backgroundColor: colors.primary,
    padding: spacing.xxl,
    borderRadius: radius.xl,
    marginBottom: 28,
  },
  welcomeLabel: {
    color: colors.welcomeEyebrow,
    fontSize: typography.caption,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  welcomeTitle: {
    color: colors.primaryText,
    fontSize: 23,
    fontWeight: '800',
    marginTop: spacing.md,
  },
  welcomeText: {
    color: colors.softText,
    fontSize: typography.body,
    lineHeight: 21,
    marginTop: 10,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.section,
    fontWeight: '700',
    marginBottom: spacing.lg,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.md + 2,
  },
  footer: {
    color: colors.muted,
    textAlign: 'center',
    fontSize: typography.small,
    marginTop: 36,
  },
});
