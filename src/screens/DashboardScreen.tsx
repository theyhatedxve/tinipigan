import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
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
  const styles = useMemo(
    () => getDashboardStyles(palette, preferences.largeText, isDark),
    [palette, preferences.largeText, isDark]
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const protectionPct = Math.round(
    (readyCheckCount / Math.max(1, protectionChecks.length)) * 100
  );
  const todayPillLabel = new Date()
    .toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })
    .toUpperCase();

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
        {/* Deep Purple Command Hero */}
        <View style={styles.heroCard}>
          <View style={styles.heroWaveOuter} />
          <View style={styles.heroWaveInner} />

          <View style={styles.topNavRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open sidebar menu"
              onPress={() => setSidebarOpen(true)}
              style={({ pressed }) => [
                styles.headerIconBtn,
                pressed && styles.headerIconBtnPressed,
              ]}
            >
              <AppIcon name="menu" color="#FFFFFF" size={20} />
            </Pressable>

            <View style={styles.datePill}>
              <Text style={styles.datePillText}>{todayPillLabel}</Text>
            </View>
          </View>

          <View style={styles.greetingBlock}>
            <Text accessibilityRole="header" style={styles.greetingTitle}>
              {greeting}
            </Text>
            <Text style={styles.greetingSubtitle}>
              Here&apos;s everything across your Life OS.
            </Text>
          </View>

          {/* 3-Column Totals: Credentials, Notes, Tasks */}
          <View style={styles.totalsRow}>
            <Pressable
              accessibilityRole="button"
              onPress={openVault}
              style={({ pressed }) => [
                styles.totalCard,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.totalLabelRow}>
                <AppIcon name="key-round" color="#D8B4FE" size={14} />
                <Text style={styles.totalLabel} numberOfLines={1}>
                  Credentials
                </Text>
              </View>
              <Text style={styles.totalCount}>{counts.vaultItems}</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={openNotes}
              style={({ pressed }) => [
                styles.totalCard,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.totalLabelRow}>
                <AppIcon name="notes" color="#D8B4FE" size={14} />
                <Text style={styles.totalLabel} numberOfLines={1}>
                  Notes
                </Text>
              </View>
              <Text style={styles.totalCount}>{counts.savedNotes}</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={openTasks}
              style={({ pressed }) => [
                styles.totalCard,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.totalLabelRow}>
                <AppIcon name="tasks" color="#D8B4FE" size={14} />
                <Text style={styles.totalLabel} numberOfLines={1}>
                  Tasks
                </Text>
              </View>
              <Text style={styles.totalCount}>{counts.openTasks}</Text>
            </Pressable>
          </View>
        </View>

        {/* Overdue Tasks Alert Strip */}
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
            <Text style={styles.overdueLink}>View tasks →</Text>
          </Pressable>
        ) : null}

        {/* Income Activity Card + Area Chart */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open Finance and Income Activity"
          onPress={openFinance}
          style={({ pressed }) => [
            styles.widgetCard,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.widgetHeader}>
            <View style={styles.widgetHeaderLeft}>
              <View style={styles.widgetIconTile}>
                <AppIcon name="trending-up" color={palette.primary} size={17} />
              </View>
              <Text style={styles.widgetTitle}>Income Activity</Text>
            </View>
            <View style={styles.livePill}>
              <View style={styles.liveDot} />
              <Text style={styles.livePillText}>Active</Text>
            </View>
          </View>

          <View style={styles.incomeMetricsRow}>
            <View style={[styles.incomeMetricBox, styles.incomeMetricPrimary]}>
              <Text style={styles.incomeMetricEyebrow}>THIS MONTH</Text>
              <Text
                style={[
                  styles.incomeMetricValue,
                  styles.incomeMetricPrimaryValue,
                ]}
                numberOfLines={1}
              >
                {formatMinorToMoney(
                  overview.thisMonthIncomeMinor,
                  overview.incomeCurrency
                )}
              </Text>
            </View>
            <View style={styles.incomeMetricBox}>
              <Text style={styles.incomeMetricEyebrow}>ALL-TIME</Text>
              <Text style={styles.incomeMetricValue} numberOfLines={1}>
                {formatMinorToMoney(
                  overview.allTimeIncomeMinor,
                  overview.incomeCurrency
                )}
              </Text>
            </View>
          </View>

          <IncomeAreaChart
            data={overview.monthlyIncomeSeries}
            currencyCode={overview.incomeCurrency}
            strokeColor={palette.primary}
            gridColor={palette.border}
            labelColor={palette.muted}
            largeText={preferences.largeText}
          />
        </Pressable>

        {/* Recent Credentials Card */}
        <View style={styles.widgetCard}>
          <View style={styles.widgetHeader}>
            <View style={styles.widgetHeaderLeft}>
              <View style={styles.widgetIconTile}>
                <AppIcon name="key-round" color={palette.primary} size={17} />
              </View>
              <Text style={styles.widgetTitle}>Recent Credentials</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              hitSlop={10}
              onPress={openVault}
            >
              <Text style={styles.viewAllText}>View all</Text>
            </Pressable>
          </View>

          {overview.recentCredentials.length === 0 ? (
            <Text style={styles.emptyText}>
              No credentials saved yet. Store encrypted logins in Vault.
            </Text>
          ) : (
            <View style={styles.rowList}>
              {overview.recentCredentials.map((cred) => (
                <Pressable
                  key={cred.id}
                  accessibilityRole="button"
                  onPress={openVault}
                  style={({ pressed }) => [
                    styles.credentialRow,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.credentialAvatar}>
                    <AppIcon name="lock" color={palette.primary} size={16} />
                  </View>
                  <View style={styles.credentialTextWrap}>
                    <Text style={styles.credentialTitle} numberOfLines={1}>
                      {cred.title}
                    </Text>
                    <Text style={styles.credentialSub} numberOfLines={1}>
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

        {/* Upcoming Tasks Card */}
        <View style={styles.widgetCard}>
          <View style={styles.widgetHeader}>
            <View style={styles.widgetHeaderLeft}>
              <View style={styles.widgetIconTile}>
                <AppIcon name="calendar" color={palette.primary} size={17} />
              </View>
              <Text style={styles.widgetTitle}>Upcoming Tasks</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              hitSlop={10}
              onPress={openTasks}
            >
              <Text style={styles.viewAllText}>View all</Text>
            </Pressable>
          </View>

          {overview.upcomingTasks.length === 0 ? (
            <Text style={styles.emptyText}>
              You&apos;re all caught up. Add a task to track upcoming work.
            </Text>
          ) : (
            <View style={styles.rowList}>
              {overview.upcomingTasks.map((task) => (
                <Pressable
                  key={task.id}
                  accessibilityRole="button"
                  onPress={() => openTaskById(task.id)}
                  style={({ pressed }) => [
                    styles.upcomingRow,
                    pressed && styles.pressed,
                  ]}
                >
                  <View
                    style={
                      task.urgency === 'overdue'
                        ? styles.taskDotOverdue
                        : task.urgency === 'soon'
                          ? styles.taskDotSoon
                          : styles.taskDotNormal
                    }
                  />
                  <Text style={styles.upcomingTitle} numberOfLines={1}>
                    {task.title}
                  </Text>
                  <View style={styles.upcomingDatePill}>
                    <Text style={styles.upcomingDate}>{task.dueDateLabel}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* World Clocks Card (Live) */}
        <View style={styles.widgetCard}>
          <View style={styles.widgetHeader}>
            <View style={styles.widgetHeaderLeft}>
              <View style={styles.widgetIconTile}>
                <AppIcon name="clock" color={palette.primary} size={17} />
              </View>
              <Text style={styles.widgetTitle}>World Clocks</Text>
            </View>
            <View style={styles.livePill}>
              <View style={styles.liveDot} />
              <Text style={styles.livePillText}>Live</Text>
            </View>
          </View>

          <View style={styles.rowList}>
            {worldClocks.map((clock) => (
              <Pressable
                key={clock.id}
                accessibilityRole="button"
                accessibilityHint={
                  clock.isLocal ? undefined : 'Long press to remove city'
                }
                onLongPress={() => {
                  if (!clock.isLocal) removeClockCity(clock.id);
                }}
                style={styles.clockRow}
              >
                <View style={styles.clockLeft}>
                  <Text style={styles.clockCity}>{clock.city}</Text>
                  {clock.isLocal ? (
                    <View style={styles.localBadge}>
                      <Text style={styles.localBadgeText}>Local</Text>
                    </View>
                  ) : null}
                </View>
                <View style={styles.clockRight}>
                  <Text style={styles.clockTime}>{clock.timeText}</Text>
                  <Text style={styles.clockDate}>{clock.dateText}</Text>
                </View>
              </Pressable>
            ))}
          </View>

          {availableCities.length > 0 ? (
            <>
              <Pressable
                accessibilityRole="button"
                onPress={() => setShowCityPicker((open) => !open)}
                style={styles.addCityButton}
              >
                <Text style={styles.addCityText}>
                  {showCityPicker
                    ? 'Close city list'
                    : '+ Add city or country →'}
                </Text>
              </Pressable>

              {showCityPicker ? (
                <View style={styles.cityPickerWrap}>
                  {availableCities.map((city) => (
                    <Pressable
                      key={city.id}
                      accessibilityRole="button"
                      onPress={() => addClockCity(city)}
                      style={styles.cityChip}
                    >
                      <Text style={styles.cityChipText}>+ {city.city}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </>
          ) : null}
        </View>

        {/* Vault Protection Card */}
        <View style={styles.widgetCard}>
          <View style={styles.widgetHeader}>
            <View style={styles.widgetHeaderLeft}>
              <View style={styles.widgetIconTile}>
                <AppIcon
                  name="shield-check"
                  color={palette.primary}
                  size={17}
                />
              </View>
              <Text style={styles.widgetTitle}>Vault Protection</Text>
            </View>
            <View style={styles.readyPill}>
              <Text style={styles.readyPillText}>
                {readyCheckCount === protectionChecks.length
                  ? 'Ready'
                  : 'Needs setup'}
              </Text>
            </View>
          </View>

          <View style={styles.protectionTopRow}>
            <View>
              <Text style={styles.protectionScore}>
                {readyCheckCount}/{protectionChecks.length}
              </Text>
              <Text style={styles.protectionSubLabel}>checks ready</Text>
            </View>
            <View style={styles.protectionTrack}>
              <View
                style={[
                  styles.protectionFill,
                  { width: `${protectionPct}%` },
                ]}
              />
            </View>
          </View>

          <View style={styles.rowList}>
            {protectionChecks.map((item) => (
              <Pressable
                key={item.label}
                accessibilityRole="button"
                onPress={item.onPress}
                style={({ pressed }) => [
                  styles.checkRow,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.checkLeft}>
                  <View
                    style={[
                      styles.checkDot,
                      !item.ready && { backgroundColor: '#D97706' },
                    ]}
                  />
                  <Text style={styles.checkLabel}>{item.label}</Text>
                </View>
                <Text style={styles.checkDetail}>{item.detail}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={openBackup}
            style={({ pressed }) => [
              styles.backupCta,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.backupCtaLabel}>Create Backup</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
