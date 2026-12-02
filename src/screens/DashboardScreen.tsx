import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { ModuleCard } from '../components/ModuleCard';
import { usePreferences } from '../context/PreferencesContext';
import { useDashboard } from '../logic/dashboard/useDashboard';
import { getDashboardStyles } from '../styles/dashboard.styles';

export function DashboardScreen() {
  const {
    todayEyebrow,
    daySummary,
    upNext,
    cards,
    openTodayTasks,
    openSettings,
    lockNow,
  } = useDashboard();
  const { palette, preferences } = usePreferences();
  const styles = getDashboardStyles(palette, preferences.largeText);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Text accessibilityRole="header" style={styles.title}>
            Tinipigan
          </Text>

          <View style={styles.headerActionRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open Settings"
              onPress={openSettings}
              style={({ pressed }) => [
                styles.headerIconBtn,
                pressed && styles.headerIconBtnPressed,
              ]}
            >
              <AppIcon name="settings" color={palette.primary} size={20} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Lock Tinipigan now"
              onPress={lockNow}
              style={({ pressed }) => [
                styles.headerIconBtn,
                pressed && styles.headerIconBtnPressed,
              ]}
            >
              <AppIcon name="lock" color={palette.primary} size={19} />
            </Pressable>
          </View>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroWaveOuter} />
          <View style={styles.heroWaveInner} />

          <Text style={styles.heroEyebrow}>{todayEyebrow}</Text>
          <Text accessibilityRole="header" style={styles.heroTitle}>
            A look at your day
          </Text>
          <Text style={styles.heroSummary}>{daySummary}</Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View today's tasks"
            onPress={openTodayTasks}
            style={({ pressed }) => [
              styles.heroCtaButton,
              pressed && styles.heroCtaPressed,
            ]}
          >
            <Text style={styles.heroCtaLabel}>View today’s tasks</Text>
            <AppIcon name="chevron-right" color="#7525D8" size={18} />
          </Pressable>
        </View>

        <Text accessibilityRole="header" style={styles.sectionTitle}>
          Up next
        </Text>

        {upNext.length === 0 ? (
          <View style={styles.emptyUpNextCard}>
            <Text style={styles.emptyUpNextText}>
              You’re all caught up. Add a task or event to see it here.
            </Text>
          </View>
        ) : (
          <View style={styles.upNextList}>
            {upNext.map((item) => (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={`${item.title}. ${item.subtitle}.`}
                onPress={() => router.push(item.route)}
                style={({ pressed }) => [
                  styles.upNextCard,
                  pressed && styles.upNextCardPressed,
                ]}
              >
                <View style={styles.upNextIconTile}>
                  <AppIcon name={item.icon} color={palette.primary} size={20} />
                </View>
                <View style={styles.upNextTextWrap}>
                  <Text style={styles.upNextTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.upNextSubtitle} numberOfLines={1}>
                    {item.subtitle}
                  </Text>
                </View>
                <AppIcon name="chevron-right" color={palette.muted} size={18} />
              </Pressable>
            ))}
          </View>
        )}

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
      </ScrollView>
    </SafeAreaView>
  );
}
