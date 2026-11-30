
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  colors,
  radius,
  spacing,
  typography,
} from '../../design/tokens/theme';
import { dashboardModules } from '../../features/dashboard/domain/dashboardModules';
import { ModuleCard } from '../../shared/components/ModuleCard';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>YOUR PERSONAL SPACE</Text>
          <Text style={styles.title}>Tinipigan 💜</Text>
          <Text style={styles.subtitle}>
            Everything important, in one place.
          </Text>
        </View>

        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeLabel}>WELCOME HOME</Text>
          <Text style={styles.welcomeTitle}>
            Your space, your peace.
          </Text>
          <Text style={styles.welcomeText}>
            A personal organizer built for privacy and offline use.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Your Space</Text>

        <View style={styles.grid}>
          {dashboardModules.map((module) => (
            <ModuleCard key={module.title} {...module} />
          ))}
        </View>

        <Text style={styles.footer}>
          Made with care. Kept with love.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
    color: '#E9D7FF',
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
