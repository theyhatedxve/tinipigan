import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { CalendarClock, CheckCircle2, ChevronRight, KeyRound, ShieldCheck } from 'lucide-react-native';

import { GREETING_TOP } from '../components/finance/FinanceGreeting';
import { DashboardClocksCard } from '../components/DashboardClocksCard';
import { DashboardHero } from '../components/DashboardHero';
import { DashboardProtectionCard } from '../components/DashboardProtectionCard';
import { DashboardWeatherCard } from '../components/DashboardWeatherCard';
import { DashboardFinanceCards } from '../components/DashboardFinanceCards';
import { SkeletonDashboard } from '../components/LoadingSkeleton';
import { MuniWelcomeTour } from '../components/MuniWelcomeTour';
import { ScreenTransition } from '../components/ScreenTransition';
import { SidebarDrawer } from '../components/SidebarDrawer';
import { usePreferences } from '../context/PreferencesContext';
import { useDashboard } from '../logic/dashboard/useDashboard';
import { scaleFontSize } from '../styles/theme';

export function DashboardScreen() {
  const {
    isLoading, refresh, showMuniTour, finishMuniTour, counts, overview, muniMessage, worldClocks, availableCities,
    showCityPicker, setShowCityPicker, addClockCity, removeClockCity,
    protectionChecks, readyCheckCount,
    openTasks, openNotes, openVault, openFinance, openBackup, openSettings, openTaskById, lockNow,
  } = useDashboard();
  const { palette, isDark, preferences } = usePreferences();
  const focused = useIsFocused();
  const insets = useSafeAreaInsets();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    try {
      setRefreshing(true);
      await refresh();
    } finally {
      setRefreshing(false);
    }
  }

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
      <MuniWelcomeTour visible={showMuniTour} onFinish={finishMuniTour} />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={palette.primary}
            colors={[palette.primary]}
          />
        }
      >
        <DashboardHero
          message={muniMessage}
          counts={counts}
          sidebarOpen={sidebarOpen}
          hideMascot={showMuniTour}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenVault={openVault}
          onOpenNotes={openNotes}
          onOpenTasks={openTasks}
        />

        {isLoading ? (
          <SkeletonDashboard />
        ) : (
          <ScreenTransition style={{ gap: 18 }}>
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
            <View style={styles.headingGroup}>
              <Text style={[styles.sectionTitle, { color: palette.text, fontSize: size(16) }]}>
                Upcoming tasks
              </Text>
              {overview.upcomingTasks.length > 0 ? (
                <View style={[styles.countChip, { backgroundColor: palette.primaryLight }]}>
                  <Text style={[styles.countText, { color: palette.primary, fontSize: size(11) }]}>
                    {overview.upcomingTasks.length}
                  </Text>
                </View>
              ) : null}
            </View>
            <Pressable accessibilityRole="button" onPress={openTasks} style={styles.actionBtn}>
              <Text style={[styles.action, { color: palette.primary, fontSize: size(13) }]}>See all</Text>
              <ChevronRight size={15} color={palette.primary} strokeWidth={2.2} />
            </Pressable>
          </View>

          <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            {overview.upcomingTasks.length === 0 ? (
              <Pressable accessibilityRole="button" onPress={openTasks}
                style={({ pressed }) => [styles.emptyRow, pressed && styles.pressed]}>
                <View style={[styles.emptyIcon, { backgroundColor: isDark ? '#143326' : '#E6F7EE' }]}>
                  <CheckCircle2 size={18} color={isDark ? '#4ADE80' : '#15803D'} strokeWidth={2.2} />
                </View>
                <View style={styles.rowBody}>
                  <Text style={[styles.emptyTitle, { color: palette.text, fontSize: size(14) }]}>
                    All caught up
                  </Text>
                  <Text style={[styles.rowSub, { color: palette.muted, fontSize: size(12) }]}>
                    No upcoming tasks scheduled
                  </Text>
                </View>
                <ChevronRight size={16} color={palette.muted} />
              </Pressable>
            ) : (
              overview.upcomingTasks.map((task, idx) => {
                const badgeBg = task.urgency === 'overdue'
                  ? (isDark ? '#3B1422' : '#FEECEF')
                  : task.urgency === 'soon'
                    ? (isDark ? '#36260F' : '#FEF3DC')
                    : softBg;
                const badgeFg = task.urgency === 'overdue'
                  ? (isDark ? '#FB7185' : '#BE123C')
                  : task.urgency === 'soon'
                    ? (isDark ? '#FBBF24' : '#B45309')
                    : palette.primary;
                return (
                  <View key={task.id}>
                    {idx > 0 ? <View style={[styles.divider, { borderTopColor: palette.border }]} /> : null}
                    <Pressable accessibilityRole="button" onPress={() => openTaskById(task.id)}
                      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
                      <View style={[styles.urgencyRail, { backgroundColor: badgeFg }]} />
                      <View style={styles.rowBody}>
                        <Text style={[styles.rowTitle, { color: palette.text, fontSize: size(14) }]} numberOfLines={1}>
                          {task.title}
                        </Text>
                      </View>
                      <View style={[styles.duePill, { backgroundColor: badgeBg }]}>
                        <CalendarClock size={12} color={badgeFg} strokeWidth={2.2} />
                        <Text style={[styles.dueText, { color: badgeFg, fontSize: size(11) }]}>
                          {task.dueDateLabel}
                        </Text>
                      </View>
                    </Pressable>
                  </View>
                );
              })
            )}
          </View>
        </View>

        {/* Recent Credentials */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.headingGroup}>
              <Text style={[styles.sectionTitle, { color: palette.text, fontSize: size(16) }]}>
                Recent credentials
              </Text>
              {overview.recentCredentials.length > 0 ? (
                <View style={[styles.countChip, { backgroundColor: palette.primaryLight }]}>
                  <Text style={[styles.countText, { color: palette.primary, fontSize: size(11) }]}>
                    {overview.recentCredentials.length}
                  </Text>
                </View>
              ) : null}
            </View>
            <Pressable accessibilityRole="button" onPress={openVault} style={styles.actionBtn}>
              <Text style={[styles.action, { color: palette.primary, fontSize: size(13) }]}>Vault</Text>
              <ChevronRight size={15} color={palette.primary} strokeWidth={2.2} />
            </Pressable>
          </View>

          {overview.recentCredentials.length === 0 ? (
            <Pressable accessibilityRole="button" onPress={openVault}
              style={({ pressed }) => [
                styles.card, styles.emptyRow,
                { backgroundColor: palette.surface, borderColor: palette.border },
                pressed && styles.pressed,
              ]}>
              <View style={[styles.emptyIcon, { backgroundColor: softBg }]}>
                <ShieldCheck size={18} color={palette.primary} strokeWidth={2.1} />
              </View>
              <View style={styles.rowBody}>
                <Text style={[styles.emptyTitle, { color: palette.text, fontSize: size(14) }]}>
                  Vault is empty
                </Text>
                <Text style={[styles.rowSub, { color: palette.muted, fontSize: size(12) }]}>
                  Save logins, cards, or private notes
                </Text>
              </View>
              <ChevronRight size={16} color={palette.muted} />
            </Pressable>
          ) : (
            <View style={styles.credGrid}>
              {overview.recentCredentials.map((cred) => (
                <Pressable key={cred.id} accessibilityRole="button" onPress={openVault}
                  style={({ pressed }) => [
                    styles.credTile,
                    { backgroundColor: palette.surface, borderColor: palette.border },
                    pressed && styles.pressed,
                  ]}>
                  <View style={styles.credTop}>
                    <View style={[styles.iconBadge, { backgroundColor: softBg }]}>
                      <KeyRound size={15} color={palette.primary} strokeWidth={2.1} />
                    </View>
                    <ChevronRight size={15} color={palette.muted} />
                  </View>
                  <Text style={[styles.credTitle, { color: palette.text, fontSize: size(14) }]} numberOfLines={1}>
                    {cred.title}
                  </Text>
                  <Text style={[styles.rowSub, { color: palette.muted, fontSize: size(11) }]} numberOfLines={1}>
                    {cred.typeLabel}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        <DashboardWeatherCard />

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
          </ScreenTransition>
        )}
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
  section: { gap: 10, marginTop: 4 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 2 },
  headingGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontWeight: '800', letterSpacing: -0.3 },
  countChip: { minWidth: 22, height: 20, paddingHorizontal: 6, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  countText: { fontWeight: '800', fontVariant: ['tabular-nums'] },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 4 },
  action: { fontWeight: '700' },
  card: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, marginLeft: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 14 },
  urgencyRail: { width: 4, height: 24, borderRadius: 2 },
  duePill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 10 },
  dueText: { fontWeight: '700', fontVariant: ['tabular-nums'] },
  rowBody: { flex: 1, gap: 2 },
  rowTitle: { fontWeight: '700' },
  rowSub: { fontWeight: '500' },
  emptyRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  emptyIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontWeight: '700' },
  credGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  credTile: {
    flexGrow: 1, flexBasis: '47%', minWidth: 140, borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth, padding: 14, gap: 6,
  },
  credTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  credTitle: { fontWeight: '700', letterSpacing: -0.2 },
  iconBadge: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.74 },
});
