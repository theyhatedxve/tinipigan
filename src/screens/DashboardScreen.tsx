import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { DashboardClocksCard } from '../components/DashboardClocksCard';
import { DashboardHero } from '../components/DashboardHero';
import { DashboardProtectionCard } from '../components/DashboardProtectionCard';
import { IncomeAreaChart } from '../components/IncomeAreaChart';
import { SidebarDrawer } from '../components/SidebarDrawer';
import { usePreferences } from '../context/PreferencesContext';
import { useDashboard } from '../logic/dashboard/useDashboard';
import { formatMinorToMoney } from '../logic/finance/moneyMath';
import { getDashboardStyles } from '../styles/dashboard.styles';

export function DashboardScreen() {
  const {
    greeting,
    counts,
    overview,
    worldClocks,
    availableCities,
    showCityPicker,
    setShowCityPicker,
    addClockCity,
    removeClockCity,
    protectionChecks,
    readyCheckCount,
    openTasks,
    openNotes,
    openVault,
    openFinance,
    openBackup,
    openSettings,
    openTaskById,
    lockNow,
  } = useDashboard();
  const { palette, isDark, preferences } = usePreferences();
  const styles = getDashboardStyles(palette, preferences.largeText, isDark);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <SidebarDrawer
        visible={sidebarOpen}
        counts={counts}
        onClose={() => setSidebarOpen(false)}
        onOpenSettings={openSettings}
        onLockNow={lockNow}
      />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <DashboardHero
          greeting={greeting}
          dateLabel={todayLabel}
          counts={counts}
          styles={styles}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenVault={openVault}
          onOpenNotes={openNotes}
          onOpenTasks={openTasks}
        />

        {overview.overdueTaskCount > 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={openTasks}
            style={({ pressed }) => [
              styles.overdueBanner,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.overdueLeft}>
              <View style={styles.overdueDot} />
              <Text style={styles.overdueText}>
                {overview.overdueTaskCount === 1
                  ? '1 task overdue'
                  : `${overview.overdueTaskCount} tasks overdue`}
              </Text>
            </View>
            <Text style={styles.overdueLink}>Review →</Text>
          </Pressable>
        ) : null}

        {/* Income Activity (Primary Focus) */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open Finance and Income Activity"
          onPress={openFinance}
          style={({ pressed }) => [
            styles.sectionCard,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Income Activity</Text>
            <Text style={styles.sectionAction}>Open Finance</Text>
          </View>

          <View style={styles.incomeHeadlineRow}>
            <View style={styles.incomePrimaryBlock}>
              <Text style={styles.incomePrimaryValue} numberOfLines={1}>
                {formatMinorToMoney(
                  overview.thisMonthIncomeMinor,
                  overview.incomeCurrency
                )}
              </Text>
              <Text style={styles.incomeMetricLabel}>This month</Text>
            </View>
            <View style={styles.incomeSecondaryBlock}>
              <Text style={styles.incomeSecondaryValue} numberOfLines={1}>
                {formatMinorToMoney(
                  overview.allTimeIncomeMinor,
                  overview.incomeCurrency
                )}
              </Text>
              <Text style={styles.incomeMetricLabel}>All-time</Text>
            </View>
          </View>

          <IncomeAreaChart
            data={overview.monthlyIncomeSeries}
            currencyCode={overview.incomeCurrency}
            strokeColor={palette.primary}
            gridColor={palette.border}
            labelColor={palette.muted}
          />
        </Pressable>

        {/* Upcoming Tasks */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Upcoming Tasks</Text>
            <Pressable accessibilityRole="button" onPress={openTasks}>
              <Text style={styles.sectionAction}>View all</Text>
            </Pressable>
          </View>

          {overview.upcomingTasks.length === 0 ? (
            <Text style={styles.emptyText}>
              You&apos;re all caught up. Add a task to track upcoming work.
            </Text>
          ) : (
            <View style={styles.listWrap}>
              {overview.upcomingTasks.map((task, idx) => (
                <Pressable
                  key={task.id}
                  accessibilityRole="button"
                  onPress={() => openTaskById(task.id)}
                  style={({ pressed }) => [
                    styles.listRow,
                    idx > 0 && styles.listRowDivider,
                    pressed && styles.pressed,
                  ]}
                >
                  <View
                    style={
                      task.urgency === 'overdue'
                        ? styles.statusDotOverdue
                        : task.urgency === 'soon'
                          ? styles.statusDotSoon
                          : styles.statusDotNormal
                    }
                  />
                  <Text
                    style={[styles.rowTitle, { flex: 1 }]}
                    numberOfLines={1}
                  >
                    {task.title}
                  </Text>
                  <Text style={styles.rowTrailingValue}>
                    {task.dueDateLabel}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Recent Credentials */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Credentials</Text>
            <Pressable accessibilityRole="button" onPress={openVault}>
              <Text style={styles.sectionAction}>View all</Text>
            </Pressable>
          </View>

          {overview.recentCredentials.length === 0 ? (
            <Text style={styles.emptyText}>
              No credentials saved yet. Store encrypted logins in Vault.
            </Text>
          ) : (
            <View style={styles.listWrap}>
              {overview.recentCredentials.map((cred, idx) => (
                <Pressable
                  key={cred.id}
                  accessibilityRole="button"
                  onPress={openVault}
                  style={({ pressed }) => [
                    styles.listRow,
                    idx > 0 && styles.listRowDivider,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.listIconCircle}>
                    <AppIcon name="lock" color={palette.primary} size={14} />
                  </View>
                  <View style={styles.rowBody}>
                    <Text style={styles.rowTitle} numberOfLines={1}>
                      {cred.title}
                    </Text>
                    <Text style={styles.rowSubtitle} numberOfLines={1}>
                      {cred.typeLabel}
                    </Text>
                  </View>
                  <AppIcon
                    name="chevron-right"
                    color={palette.muted}
                    size={16}
                  />
                </Pressable>
              ))}
            </View>
          )}
        </View>

        <DashboardClocksCard
          worldClocks={worldClocks}
          availableCities={availableCities}
          showCityPicker={showCityPicker}
          styles={styles}
          onToggleCityPicker={() => setShowCityPicker((open) => !open)}
          onAddCity={addClockCity}
          onRemoveCity={removeClockCity}
        />

        <DashboardProtectionCard
          checks={protectionChecks}
          readyCount={readyCheckCount}
          styles={styles}
          onOpenBackup={openBackup}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
