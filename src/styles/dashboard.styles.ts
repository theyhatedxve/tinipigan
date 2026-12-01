import { StyleSheet } from 'react-native';
import { colors, radius, spacing, typography } from './theme';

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
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerTextGroup: {
    flex: 1,
  },
  lockButton: {
    minHeight: 48,
    minWidth: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockButtonPressed: {
    opacity: 0.8,
  },
  lockButtonLabel: {
    fontSize: typography.small,
    fontWeight: '700',
    color: colors.primary,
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
  summaryLine: {
    color: colors.primaryText,
    fontSize: typography.small,
    fontWeight: '700',
    marginTop: spacing.md,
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
