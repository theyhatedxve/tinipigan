import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ModuleCard } from '../components/ModuleCard';
import { useDashboard } from '../logic/dashboard/useDashboard';
import { dashboardStyles as styles } from '../styles/dashboard.styles';

export function DashboardScreen() {
  const { counts, cards, lockNow } = useDashboard();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerTopRow}>
            <View style={styles.headerTextGroup}>
              <Text style={styles.eyebrow}>YOUR PERSONAL SPACE</Text>
              <Text accessibilityRole="header" style={styles.title}>
                Tinipigan 💜
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Lock Tinipigan now"
              onPress={lockNow}
              style={({ pressed }) => [
                styles.lockButton,
                pressed && styles.lockButtonPressed,
              ]}
            >
              <Text style={styles.lockButtonLabel}>Lock</Text>
            </Pressable>
          </View>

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
          <Text style={styles.summaryLine}>
            {counts.openTasks} open tasks · {counts.upcomingEvents} upcoming
            events · {counts.savedNotes} notes
          </Text>
        </View>

        <Text accessibilityRole="header" style={styles.sectionTitle}>
          Your Space
        </Text>

        <View style={styles.grid}>
          {cards.map((card) => (
            <ModuleCard
              key={card.key}
              icon={card.icon}
              title={card.title}
              description={card.description}
              statusText={card.statusText}
              onPress={card.onPress}
            />
          ))}
        </View>

        <Text style={styles.footer}>Made with care. Kept with love.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
