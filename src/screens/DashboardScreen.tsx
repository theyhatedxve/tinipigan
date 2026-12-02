import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { IncomeAreaChart } from '../components/IncomeAreaChart';
import { ModuleCard } from '../components/ModuleCard';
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
    cards,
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

  const protectionPct = Math.round(
    (readyCheckCount / Math.max(1, protectionChecks.length)) * 100
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header & Greeting */}
        <View style={styles.headerRow}>
          <View style={styles.headerTextWrap}>
            <Text accessibilityRole="header" style={styles.greetingTitle}>
              {greeting}
            </Text>
            <Text style={styles.greetingSubtitle}>
              Here&apos;s everything across your Life OS.
            </Text>
          </View>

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

        {/* 3-Column Totals: Credentials, Notes, Tasks */}
        <View style={styles.totalsRow}>
          <Pressable
            accessibilityRole="button"
            onPress={openVault}
            style={({ pressed }) => [styles.totalCard, pressed && styles.pressed]}
          >
            <View style={styles.totalLabelRow}>
              <AppIcon name="key-round" color={palette.primary} size={15} />
              <Text style={styles.totalLabel} numberOfLines={1}>
                Credentials
              </Text>
            </View>
            <Text style={styles.totalCount}>{counts.vaultItems}</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={openNotes}
            style={({ pressed }) => [styles.totalCard, pressed && styles.pressed]}
          >
            <View style={styles.totalLabelRow}>
              <AppIcon name="notes" color={palette.primary} size={15} />
              <Text style={styles.totalLabel} numberOfLines={1}>
                Notes
              </Text>
            </View>
            <Text style={styles.totalCount}>{counts.savedNotes}</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={openTasks}
            style={({ pressed }) => [styles.totalCard, pressed && styles.pressed]}
          >
            <View style={styles.totalLabelRow}>
              <AppIcon name="tasks" color={palette.primary} size={15} />
              <Text style={styles.totalLabel} numberOfLines={1}>
                Tasks
              </Text>
            </View>
            <Text style={styles.totalCount}>{counts.openTasks}</Text>
          </Pressable>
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
          style={({ pressed }) => [styles.widgetCard, pressed && styles.pressed]}
        >
          <View style={styles.widgetHeader}>
            <View style={styles.widgetHeaderLeft}>
              <AppIcon name="trending-up" color={palette.primary} size={18} />
              <Text style={styles.widgetTitle}>Income Activity</Text>
            </View>
            <View style={styles.livePill}>
              <View style={styles.liveDot} />
              <Text style={styles.livePillText}>Active</Text>
            </View>
          </View>

          <View style={styles.incomeMetricsRow}>
            <View style={styles.incomeMetricBox}>
              <Text style={styles.incomeMetricEyebrow}>THIS MONTH</Text>
              <Text style={styles.incomeMetricValue} numberOfLines={1}>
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
          />
        </Pressable>

        {/* Recent Credentials Card */}
        <View style={styles.widgetCard}>
          <View style={styles.widgetHeader}>
            <View style={styles.widgetHeaderLeft}>
              <AppIcon name="key-round" color={palette.primary} size={18} />
              <Text style={styles.widgetTitle}>Recent Credentials</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={openVault}>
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
              <AppIcon name="calendar" color={palette.primary} size={18} />
              <Text style={styles.widgetTitle}>Upcoming Tasks</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={openTasks}>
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
                  <Text style={styles.upcomingDate}>{task.dueDateLabel}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* World Clocks Card (Live) */}
        <View style={styles.widgetCard}>
          <View style={styles.widgetHeader}>
            <View style={styles.widgetHeaderLeft}>
              <AppIcon name="clock" color={palette.primary} size={18} />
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
                  {showCityPicker ? 'Close city list' : '+ Add city or country →'}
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
              <AppIcon name="shield-check" color={palette.primary} size={18} />
              <Text style={styles.widgetTitle}>Vault Protection</Text>
            </View>
            <View style={styles.readyPill}>
              <Text style={styles.readyPillText}>Ready</Text>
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
              <View key={item.label} style={styles.checkRow}>
                <View style={styles.checkLeft}>
                  <View style={styles.checkDot} />
                  <Text style={styles.checkLabel}>{item.label}</Text>
                </View>
                <Text style={styles.checkDetail}>{item.detail}</Text>
              </View>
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

        {/* Quick Modules Grid */}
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
