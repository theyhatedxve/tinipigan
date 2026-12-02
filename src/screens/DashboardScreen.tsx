import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ModuleCard } from '../components/ModuleCard';
import { usePreferences } from '../context/PreferencesContext';
import { useDashboard } from '../logic/dashboard/useDashboard';
import { getDashboardStyles } from '../styles/dashboard.styles';

export function DashboardScreen() {
  const { counts, cards, openSettings, lockNow } = useDashboard();
  const { palette, preferences } = usePreferences();
  const styles = getDashboardStyles(palette, preferences.largeText);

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

            <View style={styles.headerActionRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open Favorites"
                onPress={() => router.push('/favorites')}
                style={({ pressed }) => [
                  styles.headerActionBtn,
                  pressed && styles.headerActionBtnPressed,
                ]}
              >
                <Text style={styles.headerActionLabel}>★</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open Settings"
                onPress={openSettings}
                style={({ pressed }) => [
                  styles.headerActionBtn,
                  pressed && styles.headerActionBtnPressed,
                ]}
              >
                <Text style={styles.headerActionLabel}>Settings</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Lock Tinipigan now"
                onPress={lockNow}
                style={({ pressed }) => [
                  styles.headerActionBtn,
                  pressed && styles.headerActionBtnPressed,
                ]}
              >
                <Text style={styles.headerActionLabel}>Lock</Text>
              </Pressable>
            </View>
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
          <Text style={styles.summaryLine}>
            {counts.pendingBills > 0
              ? `${counts.pendingBills} bills due`
              : `${counts.activeWallets} wallets`}{' '}
            ·{' '}
            {counts.dosesDueToday > 0
              ? `${counts.dosesDueToday} doses today`
              : `${counts.activeMedications} meds`}{' '}
            · {counts.vaultItems} vault · {counts.favoriteCount} ★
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
