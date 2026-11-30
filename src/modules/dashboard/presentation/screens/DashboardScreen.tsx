import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ModuleCard } from '../../../../shared/ui/components/ModuleCard';
import { dashboardStyles as styles } from '../../design/dashboard.styles';
import { dashboardModules } from '../../domain/dashboard-modules';

export function DashboardScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>YOUR PERSONAL SPACE</Text>
          <Text accessibilityRole="header" style={styles.title}>
            Tinipigan 💜
          </Text>
          <Text style={styles.subtitle}>
            Everything important, in one place.
          </Text>
        </View>

        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeLabel}>WELCOME HOME</Text>
          <Text style={styles.welcomeTitle}>Your space, your peace.</Text>
          <Text style={styles.welcomeText}>
            A personal organizer built for privacy and offline use.
          </Text>
        </View>

        <Text accessibilityRole="header" style={styles.sectionTitle}>
          Your Space
        </Text>

        <View style={styles.grid}>
          {dashboardModules.map((module) => (
            <ModuleCard key={module.title} {...module} />
          ))}
        </View>

        <Text style={styles.footer}>Made with care. Kept with love.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
