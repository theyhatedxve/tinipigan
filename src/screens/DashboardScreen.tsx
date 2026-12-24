import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronRight, Lock } from 'lucide-react-native';

import { GREETING_TOP } from '../components/finance/FinanceGreeting';
import { DashboardClocksCard } from '../components/DashboardClocksCard';
import { DashboardHero } from '../components/DashboardHero';
import { DashboardProtectionCard } from '../components/DashboardProtectionCard';
import { DashboardFinanceCards } from '../components/DashboardFinanceCards';
import { SidebarDrawer } from '../components/SidebarDrawer';
import { usePreferences } from '../context/PreferencesContext';
import { useDashboard } from '../logic/dashboard/useDashboard';
import { scaleFontSize } from '../styles/theme';

export function DashboardScreen() {
  const {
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
  const focused = useIsFocused();
  const insets = useSafeAreaInsets();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const softBg = isDark ? '#1A1328' : '#F4F0FA';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]}>
      <View style={[styles.statusArea, { height: insets.top }]} pointerEvents="none" />
      {focused && <StatusBar style="light" />}
      <SidebarDrawer
        visible={sidebarOpen}
        counts={counts}
        onClose={() => setSidebarOpen(false)}
        onOpenSettings={openSettings}
        onLockNow={lockNow}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <DashboardHero
          hasExpense={overview.finance?.hasExpenseToday}
          counts={counts}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenVault={openVault}
          onOpenNotes={openNotes}
          onOpenTasks={openTasks}
        />

        <DashboardFinanceCards finance={overview.finance} onOpen={openFinance} />

        {overview.overdueTaskCount > 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={openTasks}
            style={({ pressed }) => [
              styles.overduePill,
              { backgroundColor: isDark ? '#351420' : '#FEECEC' },
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.overdueLeft}>
              <View style={styles.overdueDot} />
              <Text style={[styles.overdueText, { color: isDark ? '#FB7185' : '#BE123C', fontSize: size(13) }]}>
                {overview.overdueTaskCount === 1
                  ? '1 task overdue'
                  : `${overview.overdueTaskCount} tasks overdue`}
              </Text>
            </View>
            <Text style={[styles.overdueLink, { color: isDark ? '#FB7185' : '#BE123C', fontSize: size(12) }]}>
              Review ›
            </Text>
          </Pressable>
        ) : null}

        {/* Upcoming Tasks */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.eyebrow, { color: palette.muted, fontSize: size(11) }]}>
              UPCOMING TASKS
            </Text>
            <Pressable accessibilityRole="button" onPress={openTasks}>
              <Text style={[styles.action, { color: palette.primary, fontSize: size(12) }]}>View all</Text>
            </Pressable>
          </View>

          <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            {overview.upcomingTasks.length === 0 ? (
              <Text style={[styles.emptyText, { color: palette.muted, fontSize: size(13) }]}>
                All caught up. No upcoming tasks.
              </Text>
            ) : (
              overview.upcomingTasks.map((task, idx) => (
                <View key={task.id}>
                  {idx > 0 ? <View style={[styles.divider, { borderTopColor: palette.border }]} /> : null}
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => openTaskById(task.id)}
                    style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                  >
                    <View
                      style={[
                        styles.statusDot,
                        {
                          backgroundColor:
                            task.urgency === 'overdue'
                              ? '#E11D48'
                              : task.urgency === 'soon'
                                ? '#D97706'
                                : palette.primary,
                        },
                      ]}
                    />
                    <Text style={[styles.rowTitle, { color: palette.text, fontSize: size(14) }]} numberOfLines={1}>
                      {task.title}
                    </Text>
                    <Text style={[styles.rowTrailing, { color: palette.muted, fontSize: size(12) }]}>
                      {task.dueDateLabel}
                    </Text>
                  </Pressable>
                </View>
              ))
            )}
          </View>
        </View>

        {/* Recent Credentials */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.eyebrow, { color: palette.muted, fontSize: size(11) }]}>
              RECENT CREDENTIALS
            </Text>
            <Pressable accessibilityRole="button" onPress={openVault}>
              <Text style={[styles.action, { color: palette.primary, fontSize: size(12) }]}>View all</Text>
            </Pressable>
          </View>

          <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            {overview.recentCredentials.length === 0 ? (
              <Text style={[styles.emptyText, { color: palette.muted, fontSize: size(13) }]}>
                No credentials saved yet.
              </Text>
            ) : (
              overview.recentCredentials.map((cred, idx) => (
                <View key={cred.id}>
                  {idx > 0 ? <View style={[styles.divider, { borderTopColor: palette.border }]} /> : null}
                  <Pressable
                    accessibilityRole="button"
                    onPress={openVault}
                    style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                  >
                    <View style={[styles.iconBadge, { backgroundColor: softBg }]}>
                      <Lock size={14} color={palette.primary} strokeWidth={2.1} />
                    </View>
                    <View style={styles.rowBody}>
                      <Text style={[styles.rowTitle, { color: palette.text, fontSize: size(14) }]} numberOfLines={1}>
                        {cred.title}
                      </Text>
                      <Text style={[styles.rowSub, { color: palette.muted, fontSize: size(12) }]} numberOfLines={1}>
                        {cred.typeLabel}
                      </Text>
                    </View>
                    <ChevronRight size={16} color={palette.muted} />
                  </Pressable>
                </View>
              ))
            )}
          </View>
        </View>

        <DashboardClocksCard
          worldClocks={worldClocks}
          availableCities={availableCities}
          showCityPicker={showCityPicker}
          onToggleCityPicker={() => setShowCityPicker((open) => !open)}
          onAddCity={addClockCity}
          onRemoveCity={removeClockCity}
        />

        <DashboardProtectionCard
          checks={protectionChecks}
          readyCount={readyCheckCount}
          onOpenBackup={openBackup}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  statusArea: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: GREETING_TOP },
  content: { paddingHorizontal: 18, paddingBottom: 110, gap: 18 },
  overduePill: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11 },
  overdueLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  overdueDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#E11D48' },
  overdueText: { fontWeight: '700' },
  overdueLink: { fontWeight: '800' },
  section: { gap: 8 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 2 },
  eyebrow: { fontWeight: '700', letterSpacing: 0.7 },
  action: { fontWeight: '700' },
  card: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, marginLeft: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 14, paddingVertical: 13 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  rowBody: { flex: 1, gap: 1 },
  rowTitle: { flex: 1, fontWeight: '600' },
  rowSub: { fontWeight: '500' },
  rowTrailing: { fontWeight: '600', fontVariant: ['tabular-nums'] },
  iconBadge: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  emptyText: { padding: 16, fontWeight: '500' },
  pressed: { opacity: 0.74 },
});
