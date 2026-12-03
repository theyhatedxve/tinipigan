import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { formatClockTime } from '../logic/medicine/doseRepository';
import {
  deleteMedication,
  restockMedication,
  saveFullMedication,
  type MedicationView,
} from '../logic/medicine/medicineRepository';
import {
  calculateMedicineSupply,
  formatScheduleRuleLabel,
  localIsoDate,
  parseScheduleRule,
  type ScheduleFrequency,
} from '../logic/medicine/medicineRules';
import { useMedicine } from '../logic/medicine/useMedicine';
import { reconcileRemindersOnUnlock } from '../logic/notifications/reconcileOnUnlock';
import { getMedicineStyles } from '../styles/medicine.styles';

const FREQUENCIES: { id: ScheduleFrequency; label: string }[] = [
  { id: 'daily', label: 'Daily' },
  { id: 'twice_daily', label: 'Twice daily' },
  { id: 'weekly', label: 'Weekly' },
];

const FORMS = ['Tablet', 'Capsule', 'Syrup', 'Drops'] as const;
const RESTOCK_PRESETS = [10, 30, 60] as const;

export function MedicineScreen() {
  const { status } = useAuth();
  return status === 'unlocked' ? <UnlockedMedicineScreen /> : null;
}

function UnlockedMedicineScreen() {
  const med = useMedicine();
  const { palette, isDark, preferences } = usePreferences();
  const styles = getMedicineStyles(palette, preferences.largeText, isDark);

  const [searchQuery, setSearchQuery] = useState('');
  const [dueOpen, setDueOpen] = useState(true);
  const [medsOpen, setMedsOpen] = useState(true);
  const [takenOpen, setTakenOpen] = useState(false);

  // Add / Edit Pop-Up Modal State
  const [formOpen, setFormOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<MedicationView | null>(null);
  const [formName, setFormName] = useState('');
  const [formStrength, setFormStrength] = useState('');
  const [formForm, setFormForm] = useState('Tablet');
  const [formStock, setFormStock] = useState('30');
  const [formThreshold, setFormThreshold] = useState('5');
  const [formDoseLabel, setFormDoseLabel] = useState('1 tablet');
  const [formTime, setFormTime] = useState('08:00');
  const [formFreq, setFormFreq] = useState<ScheduleFrequency>('daily');
  const [formInstructions, setFormInstructions] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSaving, setFormSaving] = useState(false);

  // Actions Menu & Restock Modal
  const [menuMed, setMenuMed] = useState<MedicationView | null>(null);
  const [restockTarget, setRestockTarget] = useState<MedicationView | null>(
    null
  );
  const [restockQty, setRestockQty] = useState('30');

  const q = searchQuery.trim().toLowerCase();

  const dueTodayDoses = useMemo(
    () =>
      med.todayDoses.filter(
        (d) =>
          d.status === 'scheduled' &&
          (!q || d.medicationName.toLowerCase().includes(q))
      ),
    [med.todayDoses, q]
  );

  const takenTodayDoses = useMemo(
    () =>
      med.todayDoses.filter(
        (d) =>
          d.status !== 'scheduled' &&
          (!q || d.medicationName.toLowerCase().includes(q))
      ),
    [med.todayDoses, q]
  );

  const filteredMeds = useMemo(
    () =>
      med.medications.filter(
        (m) =>
          !q ||
          m.displayName.toLowerCase().includes(q) ||
          (m.strengthLabel ?? '').toLowerCase().includes(q) ||
          (m.instructions ?? '').toLowerCase().includes(q)
      ),
    [med.medications, q]
  );

  const lowStockMeds = useMemo(
    () =>
      med.medications.filter((m) => {
        const threshold = m.refillThreshold ?? 5;
        return m.stockUnits <= threshold;
      }),
    [med.medications]
  );

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }

  function openNewModal() {
    setEditingMed(null);
    setFormName('');
    setFormStrength('');
    setFormForm('Tablet');
    setFormStock('30');
    setFormThreshold('5');
    setFormDoseLabel('1 tablet');
    setFormTime('08:00');
    setFormFreq('daily');
    setFormInstructions('');
    setFormError(null);
    setFormOpen(true);
  }

  function openEditModal(item: MedicationView) {
    setMenuMed(null);
    setEditingMed(item);
    setFormName(item.displayName);
    setFormStrength(item.strengthLabel ?? '');
    setFormForm(item.form ?? 'Tablet');
    setFormStock(String(item.stockUnits));
    setFormThreshold(String(item.refillThreshold ?? 5));
    const primarySched = item.schedules[0];
    setFormDoseLabel(primarySched?.doseLabel ?? '1 tablet');
    const parsedRule = primarySched
      ? parseScheduleRule(primarySched.scheduleRule)
      : null;
    setFormFreq(
      parsedRule && parsedRule.ok ? parsedRule.data.frequency : 'daily'
    );
    setFormTime(parsedRule && parsedRule.ok ? parsedRule.data.time : '08:00');
    setFormInstructions(item.instructions ?? '');
    setFormError(null);
    setFormOpen(true);
  }

  async function handleSaveForm() {
    if (formSaving) return;
    const stock = Number(formStock.trim());
    const threshold = Number(formThreshold.trim());
    if (!Number.isSafeInteger(stock) || stock < 0) {
      setFormError('Enter a valid remaining stock count (0 or more).');
      return;
    }
    if (!Number.isSafeInteger(threshold) || threshold < 0) {
      setFormError('Enter a valid buy-reminder threshold (0 or more).');
      return;
    }

    setFormSaving(true);
    setFormError(null);
    const res = await saveFullMedication({
      id: editingMed?.id,
      displayName: formName,
      form: formForm,
      strengthLabel: formStrength,
      instructions: formInstructions,
      stockUnits: stock,
      refillThreshold: threshold,
      doseLabel: formDoseLabel,
      doseUnits: 1,
      frequency: formFreq,
      timeHHMM: formTime.trim(),
      startDate: localIsoDate(),
    });
    setFormSaving(false);

    if (!res.ok) {
      setFormError(res.error);
      return;
    }

    setFormOpen(false);
    await reconcileRemindersOnUnlock().catch(() => {});
    await med.reload();
  }

  async function handleRestockSubmit() {
    if (!restockTarget) return;
    const units = Number(restockQty.trim());
    if (!Number.isSafeInteger(units) || units <= 0) return;
    const res = await restockMedication(restockTarget.id, units);
    if (!res.ok) return;
    setRestockTarget(null);
    await med.reload();
  }

  function confirmDelete(item: MedicationView) {
    setMenuMed(null);
    Alert.alert(
      `Delete ${item.displayName}?`,
      'This removes the medicine and its scheduled reminders.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteMedication(item.id);
            await reconcileRemindersOnUnlock().catch(() => {});
            await med.reload();
          },
        },
      ]
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* Header matching Tasks Screen */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={goBack}
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
          >
            <AppIcon name="arrow-left" size={20} color={palette.text} />
          </Pressable>
          <View style={styles.headerTitleWrap}>
            <Text accessibilityRole="header" style={styles.title}>
              My Medicines
            </Text>
            <Text style={styles.subtitle}>
              {dueTodayDoses.length} due today · {lowStockMeds.length} low stock
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add medicine"
          onPress={openNewModal}
          style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
        >
          <AppIcon name="plus" size={22} color="#FFFFFF" />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Highlight "Take Medicine" Hero Spotlight */}
        {(() => {
          const nextDose = dueTodayDoses[0] ?? null;
          const totalToday = dueTodayDoses.length + takenTodayDoses.length;
          const takenPct =
            totalToday > 0
              ? Math.round((takenTodayDoses.length / totalToday) * 100)
              : 0;

          if (nextDose) {
            const parent = med.medications.find(
              (m) => m.id === nextDose.medicationId
            );
            const stock = parent?.stockUnits ?? 0;
            const low = stock <= (parent?.refillThreshold ?? 5);

            return (
              <View style={styles.heroCard}>
                <View style={styles.heroOrb} />
                <View style={styles.heroTopRow}>
                  <View style={styles.heroBadge}>
                    <AppIcon name="clock" size={12} color="#FFFFFF" />
                    <Text style={styles.heroBadgeText}>
                      Next dose · {formatClockTime(nextDose.scheduledAt)}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.heroStockBadge,
                      low && styles.heroStockBadgeLow,
                    ]}
                  >
                    <Text style={styles.heroStockText}>
                      {stock} left{low ? ' · Low' : ''}
                    </Text>
                  </View>
                </View>

                <View style={styles.heroMedRow}>
                  <View style={styles.heroPillIcon}>
                    <AppIcon name="medicine" size={26} color="#FFFFFF" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.heroMedName} numberOfLines={1}>
                      {nextDose.medicationName}
                    </Text>
                    <Text style={styles.heroMedSub} numberOfLines={1}>
                      {nextDose.doseLabel}
                      {parent?.strengthLabel
                        ? ` · ${parent.strengthLabel}`
                        : ''}
                      {parent?.instructions
                        ? ` · ${parent.instructions}`
                        : ''}
                    </Text>
                  </View>
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Take ${nextDose.medicationName}`}
                  disabled={med.busy}
                  onPress={() => void med.actOnDose(nextDose.id, 'taken')}
                  style={({ pressed }) => [
                    styles.heroTakeBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <AppIcon name="check-circle" size={20} color="#34115A" />
                  <Text style={styles.heroTakeBtnText}>Take Medicine</Text>
                </Pressable>

                <View style={styles.heroSecondaryRow}>
                  <Pressable
                    disabled={med.busy}
                    onPress={() =>
                      void med.actOnDose(nextDose.id, 'snoozed', 15)
                    }
                    style={({ pressed }) => [
                      styles.heroGhostBtn,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.heroGhostText}>Snooze 15m</Text>
                  </Pressable>
                  <Pressable
                    disabled={med.busy}
                    onPress={() => void med.actOnDose(nextDose.id, 'skipped')}
                    style={({ pressed }) => [
                      styles.heroGhostBtn,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.heroGhostText}>Skip dose</Text>
                  </Pressable>
                </View>
              </View>
            );
          }

          if (med.medications.length === 0) {
            return (
              <View style={styles.heroCard}>
                <View style={styles.heroOrb} />
                <View style={styles.heroMedRow}>
                  <View style={styles.heroPillIcon}>
                    <AppIcon name="medicine" size={26} color="#FFFFFF" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.heroMedName}>Never miss a dose</Text>
                    <Text style={styles.heroMedSub}>
                      Track remaining stock, scheduled times, and refill alerts.
                    </Text>
                  </View>
                </View>
                <Pressable
                  onPress={openNewModal}
                  style={({ pressed }) => [
                    styles.heroTakeBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <AppIcon name="plus" size={18} color="#34115A" />
                  <Text style={styles.heroTakeBtnText}>Add first medicine</Text>
                </Pressable>
              </View>
            );
          }

          return (
            <View style={styles.heroCard}>
              <View style={styles.heroOrb} />
              <View style={styles.heroTopRow}>
                <View style={styles.heroBadge}>
                  <AppIcon name="check-circle" size={12} color="#4ADE80" />
                  <Text style={styles.heroBadgeText}>All caught up</Text>
                </View>
                <Text style={styles.heroStockText}>{takenPct}% done</Text>
              </View>
              <View style={styles.heroMedRow}>
                <View style={styles.heroPillIcon}>
                  <AppIcon name="check" size={26} color="#4ADE80" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.heroMedName}>Today&apos;s doses done</Text>
                  <Text style={styles.heroMedSub}>
                    {takenTodayDoses.length} of {totalToday} logged today.
                  </Text>
                </View>
              </View>
            </View>
          );
        })()}

        {/* 2-Col Today Progress & Refill KPI */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Taken today</Text>
            <Text style={styles.kpiValue}>
              {takenTodayDoses.length} /{' '}
              {dueTodayDoses.length + takenTodayDoses.length}
            </Text>
            <View style={styles.kpiTrack}>
              <View
                style={[
                  styles.kpiFill,
                  {
                    width: `${
                      dueTodayDoses.length + takenTodayDoses.length > 0
                        ? Math.round(
                            (takenTodayDoses.length /
                              (dueTodayDoses.length + takenTodayDoses.length)) *
                              100
                          )
                        : 0
                    }%`,
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Refill status</Text>
            <Text
              style={[
                styles.kpiValue,
                lowStockMeds.length > 0 && { color: '#D97706' },
              ]}
            >
              {lowStockMeds.length === 0
                ? 'All stocked'
                : `${lowStockMeds.length} to buy`}
            </Text>
            <Text style={styles.itemSub} numberOfLines={1}>
              {med.medications.length}{' '}
              {med.medications.length === 1 ? 'medicine' : 'medicines'} tracked
            </Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchRow}>
          <AppIcon name="search" size={18} color={palette.muted} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search medicines..."
            placeholderTextColor={palette.muted}
            style={styles.searchInput}
          />
          {searchQuery.length > 0 ? (
            <Pressable onPress={() => setSearchQuery('')}>
              <AppIcon name="x" size={16} color={palette.muted} />
            </Pressable>
          ) : null}
        </View>

        {/* Remind to Buy Medicine Alert Banner */}
        {lowStockMeds.length > 0 ? (
          <View style={styles.lowStockBanner}>
            <View style={styles.lowStockTop}>
              <View style={styles.lowStockDot} />
              <Text style={styles.lowStockTitle}>
                {lowStockMeds.length === 1
                  ? `Time to buy ${lowStockMeds[0].displayName}`
                  : `${lowStockMeds.length} medicines running low — Time to buy`}
              </Text>
            </View>
            <Text style={styles.lowStockBody}>
              {lowStockMeds
                .map((m) => `${m.displayName} (${m.stockUnits} left)`)
                .join(' · ')}
            </Text>
          </View>
        ) : null}

        {med.busy ? <ActivityIndicator color={palette.primary} /> : null}

        {med.error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{med.error}</Text>
          </View>
        ) : null}

        {med.message ? (
          <View style={styles.infoBanner}>
            <Text style={styles.infoBannerText}>{med.message}</Text>
          </View>
        ) : null}

        {/* Section 1: Due Today */}
        <View style={styles.sectionCard}>
          <Pressable
            onPress={() => setDueOpen((v) => !v)}
            style={styles.sectionHeader}
          >
            <View style={styles.sectionHeaderLeft}>
              <View
                style={[styles.sectionDot, { backgroundColor: palette.primary }]}
              />
              <Text style={styles.sectionTitle}>Due Today</Text>
              <Text style={styles.sectionCount}>{dueTodayDoses.length}</Text>
              <AppIcon
                name={dueOpen ? 'chevron-down' : 'chevron-right'}
                size={15}
                color={palette.muted}
              />
            </View>
            <Pressable onPress={openNewModal} style={styles.sectionPlusBtn}>
              <AppIcon name="plus" size={16} color={palette.muted} />
            </Pressable>
          </Pressable>

          {dueOpen ? (
            dueTodayDoses.length === 0 ? (
              <Text style={styles.emptySectionText}>
                No pending doses right now.
              </Text>
            ) : (
              dueTodayDoses.map((dose) => {
                const parent = med.medications.find(
                  (m) => m.id === dose.medicationId
                );
                const stock = parent?.stockUnits ?? 0;
                const low = stock <= (parent?.refillThreshold ?? 5);

                return (
                  <View key={dose.id} style={styles.itemRow}>
                    <Pressable
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: false }}
                      onPress={() => void med.actOnDose(dose.id, 'taken')}
                      style={styles.checkCircle}
                    />
                    <View style={styles.itemBody}>
                      <View style={styles.itemTitleRow}>
                        <Text style={styles.itemTitle} numberOfLines={1}>
                          {dose.medicationName}
                        </Text>
                      </View>
                      <Text style={styles.itemSub}>
                        {dose.doseLabel}
                        {parent?.strengthLabel
                          ? ` · ${parent.strengthLabel}`
                          : ''}
                      </Text>

                      <View style={styles.pillRow}>
                        <View style={styles.timePill}>
                          <AppIcon
                            name="clock"
                            size={11}
                            color={palette.primary}
                          />
                          <Text style={styles.timePillText}>
                            {formatClockTime(dose.scheduledAt)}
                          </Text>
                        </View>
                        <View
                          style={low ? styles.stockPillLow : styles.stockPill}
                        >
                          <Text
                            style={
                              low
                                ? styles.stockPillLowText
                                : styles.stockPillText
                            }
                          >
                            {stock} left{low ? ' · Buy soon' : ''}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.quickActionRow}>
                        <Pressable
                          onPress={() => void med.actOnDose(dose.id, 'taken')}
                          style={[
                            styles.quickPillBtn,
                            styles.quickPillBtnPrimary,
                          ]}
                        >
                          <Text
                            style={[
                              styles.quickPillText,
                              styles.quickPillTextPrimary,
                            ]}
                          >
                            Mark taken
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() =>
                            void med.actOnDose(dose.id, 'snoozed', 15)
                          }
                          style={styles.quickPillBtn}
                        >
                          <Text style={styles.quickPillText}>Snooze 15m</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => void med.actOnDose(dose.id, 'skipped')}
                          style={styles.quickPillBtn}
                        >
                          <Text style={styles.quickPillText}>Skip</Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                );
              })
            )
          ) : null}
        </View>

        {/* Section 2: Active Medicines (Inventory + Schedules) */}
        <View style={styles.sectionCard}>
          <Pressable
            onPress={() => setMedsOpen((v) => !v)}
            style={styles.sectionHeader}
          >
            <View style={styles.sectionHeaderLeft}>
              <View
                style={[styles.sectionDot, { backgroundColor: '#2563EB' }]}
              />
              <Text style={styles.sectionTitle}>All Medicines</Text>
              <Text style={styles.sectionCount}>{filteredMeds.length}</Text>
              <AppIcon
                name={medsOpen ? 'chevron-down' : 'chevron-right'}
                size={15}
                color={palette.muted}
              />
            </View>
            <Pressable onPress={openNewModal} style={styles.sectionPlusBtn}>
              <AppIcon name="plus" size={16} color={palette.muted} />
            </Pressable>
          </Pressable>

          {medsOpen ? (
            filteredMeds.length === 0 ? (
              <Text style={styles.emptySectionText}>
                No medicines yet. Tap + to add one with reminders and stock
                tracking.
              </Text>
            ) : (
              filteredMeds.map((item) => {
                const threshold = item.refillThreshold ?? 5;
                const low = item.stockUnits <= threshold;
                const sched = item.schedules[0];
                const supply = calculateMedicineSupply(
                  item.stockUnits,
                  item.refillThreshold,
                  item.schedules
                );

                return (
                  <Pressable
                    key={item.id}
                    onPress={() => openEditModal(item)}
                    style={({ pressed }) => [
                      styles.itemRow,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.itemBody}>
                      <Text style={styles.itemTitle} numberOfLines={1}>
                        {item.displayName}
                      </Text>
                      <Text style={styles.itemSub} numberOfLines={1}>
                        {[item.strengthLabel, item.form, item.instructions]
                          .filter(Boolean)
                          .join(' · ') || 'No instructions'}
                      </Text>

                      <View style={styles.pillRow}>
                        {sched ? (
                          <View style={styles.timePill}>
                            <AppIcon
                              name="clock"
                              size={11}
                              color={palette.primary}
                            />
                            <Text style={styles.timePillText}>
                              {formatScheduleRuleLabel(sched.scheduleRule)}
                            </Text>
                          </View>
                        ) : null}

                        <View
                          style={low ? styles.stockPillLow : styles.stockPill}
                        >
                          <Text
                            style={
                              low
                                ? styles.stockPillLowText
                                : styles.stockPillText
                            }
                          >
                            {item.stockUnits} left (~{supply.daysRemaining}d)
                          </Text>
                        </View>

                        <View
                          style={
                            supply.daysUntilBuy === 0
                              ? styles.stockPillLow
                              : styles.timePill
                          }
                        >
                          <AppIcon
                            name="calendar"
                            size={11}
                            color={
                              supply.daysUntilBuy === 0
                                ? '#D97706'
                                : palette.primary
                            }
                          />
                          <Text
                            style={
                              supply.daysUntilBuy === 0
                                ? styles.stockPillLowText
                                : styles.timePillText
                            }
                          >
                            Buy {supply.buyDateLabel}
                          </Text>
                        </View>
                      </View>
                    </View>

                    <Pressable
                      onPress={() => setMenuMed(item)}
                      style={styles.moreBtn}
                    >
                      <AppIcon
                        name="more-vertical"
                        size={18}
                        color={palette.muted}
                      />
                    </Pressable>
                  </Pressable>
                );
              })
            )
          ) : null}
        </View>

        {/* Section 3: Taken Today (Collapsible like Completed in Tasks) */}
        <View style={styles.sectionCard}>
          <Pressable
            onPress={() => setTakenOpen((v) => !v)}
            style={styles.sectionHeader}
          >
            <View style={styles.sectionHeaderLeft}>
              <View
                style={[styles.sectionDot, { backgroundColor: '#16A34A' }]}
              />
              <Text style={styles.sectionTitle}>Taken Today</Text>
              <Text style={styles.sectionCount}>{takenTodayDoses.length}</Text>
              <AppIcon
                name={takenOpen ? 'chevron-down' : 'chevron-right'}
                size={15}
                color={palette.muted}
              />
            </View>
          </Pressable>

          {takenOpen ? (
            takenTodayDoses.length === 0 ? (
              <Text style={styles.emptySectionText}>
                No doses logged yet today.
              </Text>
            ) : (
              takenTodayDoses.map((dose) => (
                <View key={dose.id} style={styles.itemRow}>
                  <View style={[styles.checkCircle, styles.checkCircleDone]}>
                    <AppIcon name="check" size={14} color="#FFFFFF" />
                  </View>
                  <View style={styles.itemBody}>
                    <Text
                      style={[styles.itemTitle, styles.itemTitleDone]}
                      numberOfLines={1}
                    >
                      {dose.medicationName}
                    </Text>
                    <Text style={styles.itemSub}>
                      {dose.status === 'taken' ? 'Taken' : dose.status} ·{' '}
                      {formatClockTime(dose.scheduledAt)} · {dose.doseLabel}
                    </Text>
                  </View>
                </View>
              ))
            )
          ) : null}
        </View>
      </ScrollView>

      {/* Add / Edit Medicine Pop-Up Modal */}
      <Modal
        visible={formOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setFormOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingMed ? 'Edit medicine' : 'New medicine'}
              </Text>
              <Pressable onPress={() => setFormOpen(false)}>
                <AppIcon name="x" size={18} color={palette.muted} />
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={styles.modalBody}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Medicine name</Text>
                <TextInput
                  value={formName}
                  onChangeText={setFormName}
                  placeholder="e.g. Vitamin D3, Losartan"
                  placeholderTextColor={palette.muted}
                  style={styles.input}
                  maxLength={120}
                />
              </View>

              <View style={styles.twoCol}>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>Strength</Text>
                  <TextInput
                    value={formStrength}
                    onChangeText={setFormStrength}
                    placeholder="e.g. 500mg"
                    placeholderTextColor={palette.muted}
                    style={styles.input}
                  />
                </View>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>Dose per intake</Text>
                  <TextInput
                    value={formDoseLabel}
                    onChangeText={setFormDoseLabel}
                    placeholder="1 tablet"
                    placeholderTextColor={palette.muted}
                    style={styles.input}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Form</Text>
                <View style={styles.chipRow}>
                  {FORMS.map((f) => {
                    const active = formForm === f;
                    return (
                      <Pressable
                        key={f}
                        onPress={() => setFormForm(f)}
                        style={[styles.chip, active && styles.chipActive]}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            active && styles.chipTextActive,
                          ]}
                        >
                          {f}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.twoCol}>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>Remaining stock</Text>
                  <TextInput
                    value={formStock}
                    onChangeText={setFormStock}
                    placeholder="30"
                    placeholderTextColor={palette.muted}
                    keyboardType="number-pad"
                    style={styles.input}
                  />
                </View>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>Buy reminder at</Text>
                  <TextInput
                    value={formThreshold}
                    onChangeText={setFormThreshold}
                    placeholder="5"
                    placeholderTextColor={palette.muted}
                    keyboardType="number-pad"
                    style={styles.input}
                  />
                </View>
              </View>

              <View style={styles.twoCol}>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>Reminder time (HH:MM)</Text>
                  <TextInput
                    value={formTime}
                    onChangeText={setFormTime}
                    placeholder="08:00"
                    placeholderTextColor={palette.muted}
                    style={styles.input}
                    maxLength={5}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Frequency</Text>
                <View style={styles.chipRow}>
                  {FREQUENCIES.map((freq) => {
                    const active = formFreq === freq.id;
                    return (
                      <Pressable
                        key={freq.id}
                        onPress={() => setFormFreq(freq.id)}
                        style={[styles.chip, active && styles.chipActive]}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            active && styles.chipTextActive,
                          ]}
                        >
                          {freq.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Instructions (optional)</Text>
                <TextInput
                  value={formInstructions}
                  onChangeText={setFormInstructions}
                  placeholder="e.g. Take after meals"
                  placeholderTextColor={palette.muted}
                  style={styles.input}
                />
              </View>

              {formError ? (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorBannerText}>{formError}</Text>
                </View>
              ) : null}
            </ScrollView>

            <View style={styles.modalFooter}>
              <Pressable
                onPress={() => setFormOpen(false)}
                style={styles.btnSecondary}
              >
                <Text style={styles.btnSecondaryText}>Cancel</Text>
              </Pressable>
              <Pressable
                disabled={formSaving}
                onPress={() => void handleSaveForm()}
                style={styles.btnPrimary}
              >
                <Text style={styles.btnPrimaryText}>
                  {formSaving ? 'Saving...' : 'Save'}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Medicine Actions Menu Modal */}
      <Modal
        visible={menuMed !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuMed(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setMenuMed(null)}
        >
          <Pressable style={styles.modalCard} onPress={() => undefined}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} numberOfLines={1}>
                {menuMed?.displayName}
              </Text>
              <Pressable onPress={() => setMenuMed(null)}>
                <AppIcon name="x" size={18} color={palette.muted} />
              </Pressable>
            </View>
            {menuMed ? (
              <View style={{ padding: 12 }}>
                <Pressable
                  onPress={() => {
                    const target = menuMed;
                    setMenuMed(null);
                    setRestockQty('30');
                    setRestockTarget(target);
                  }}
                  style={styles.menuRow}
                >
                  <AppIcon name="plus" size={18} color={palette.primary} />
                  <Text style={styles.menuRowText}>Restock medicine</Text>
                </Pressable>
                <Pressable
                  onPress={() => openEditModal(menuMed)}
                  style={styles.menuRow}
                >
                  <AppIcon name="pencil" size={18} color={palette.primary} />
                  <Text style={styles.menuRowText}>Edit medicine</Text>
                </Pressable>
                <Pressable
                  onPress={() => confirmDelete(menuMed)}
                  style={styles.menuRow}
                >
                  <AppIcon name="trash" size={18} color={palette.danger} />
                  <Text style={styles.menuRowDanger}>Delete medicine</Text>
                </Pressable>
              </View>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Restock Pop-Up Modal */}
      <Modal
        visible={restockTarget !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setRestockTarget(null)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Restock {restockTarget?.displayName}
              </Text>
              <Pressable onPress={() => setRestockTarget(null)}>
                <AppIcon name="x" size={18} color={palette.muted} />
              </Pressable>
            </View>
            <View style={styles.modalBody}>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Add units bought</Text>
                <TextInput
                  value={restockQty}
                  onChangeText={setRestockQty}
                  keyboardType="number-pad"
                  style={styles.input}
                />
              </View>
              <View style={styles.chipRow}>
                {RESTOCK_PRESETS.map((qty) => (
                  <Pressable
                    key={qty}
                    onPress={() => setRestockQty(String(qty))}
                    style={[
                      styles.chip,
                      restockQty === String(qty) && styles.chipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        restockQty === String(qty) && styles.chipTextActive,
                      ]}
                    >
                      +{qty}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <View style={styles.modalFooter}>
              <Pressable
                onPress={() => setRestockTarget(null)}
                style={styles.btnSecondary}
              >
                <Text style={styles.btnSecondaryText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => void handleRestockSubmit()}
                style={styles.btnPrimary}
              >
                <Text style={styles.btnPrimaryText}>Add stock</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
