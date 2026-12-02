import { useState } from 'react';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import {
  formatClockTime,
  type DoseOccurrenceView,
} from '../logic/medicine/doseRepository';
import {
  formatScheduleRuleLabel,
  type ScheduleFrequency,
} from '../logic/medicine/medicineRules';
import { useMedicine } from '../logic/medicine/useMedicine';
import { getMedicineStyles } from '../styles/medicine.styles';

type Styles = ReturnType<typeof getMedicineStyles>;

const FREQUENCIES: { id: ScheduleFrequency; name: string }[] = [
  { id: 'daily', name: 'Daily' },
  { id: 'twice_daily', name: 'Twice daily' },
  { id: 'weekly', name: 'Weekly' },
];

function getTimeOfDayLabel(scheduledAt: number): string {
  const hour = new Date(scheduledAt).getHours();
  if (hour < 12) return 'Morning';
  if (hour < 17) return 'Afternoon';
  return 'Evening';
}

function formatTodayDate(): string {
  return new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

function formatDoseStatus(dose: DoseOccurrenceView): string {
  if (dose.status === 'taken') return 'Taken';
  if (dose.status === 'skipped') return 'Skipped';
  if (dose.status === 'missed') return 'Missed';
  if (dose.scheduledAt <= Date.now()) return 'Due';
  return 'Scheduled';
}

function Button({
  styles,
  title,
  onPress,
  disabled = false,
  primary = false,
}: {
  styles: Styles;
  title: string;
  onPress: () => void;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        primary ? styles.primary : styles.action,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={primary ? styles.primaryLabel : styles.actionLabel}>
        {title}
      </Text>
    </Pressable>
  );
}

function Field({
  styles,
  label,
  ...props
}: TextInputProps & { styles: Styles; label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput accessibilityLabel={label} style={styles.input} {...props} />
    </View>
  );
}

function Choices<T extends string>({
  styles,
  label,
  items,
  value,
  onChange,
  disabled,
}: {
  styles: Styles;
  label: string;
  items: readonly { id: T; name: string }[];
  value: T | '';
  onChange: (id: T) => void;
  disabled: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.choices}>
        {items.map((item) => {
          const active = value === item.id;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: active, disabled }}
              disabled={disabled}
              onPress={() => onChange(item.id)}
              style={[
                styles.choice,
                active && styles.selected,
                disabled && styles.disabled,
              ]}
            >
              <Text style={active ? styles.selectedLabel : styles.actionLabel}>
                {item.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function MedicineScreen() {
  const { status } = useAuth();
  return status === 'unlocked' ? <UnlockedMedicineScreen /> : null;
}

function UnlockedMedicineScreen() {
  const med = useMedicine();
  const { palette, isDark, preferences } = usePreferences();
  const styles = getMedicineStyles(palette, preferences.largeText, isDark);

  const [loggingDoseId, setLoggingDoseId] = useState<string | null>(null);
  const [showManage, setShowManage] = useState(false);

  const loggingDose = loggingDoseId
    ? med.todayDoses.find((d) => d.id === loggingDoseId) ?? null
    : null;

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }

  // Dedicated "Log a dose" confirmation view matching Log dose.jpg
  if (loggingDose) {
    const parentMed = med.medications.find(
      (m) => m.id === loggingDose.medicationId
    );
    const parentSched = parentMed?.schedules.find(
      (s) => s.id === loggingDose.scheduleId
    );
    const doseUnits = parentSched?.doseUnits ?? 1;
    const currentStock = parentMed?.stockUnits ?? 0;
    const projectedStock = Math.max(0, currentStock - doseUnits);

    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to Medicine"
            disabled={med.busy}
            onPress={() => setLoggingDoseId(null)}
            style={styles.backIconButton}
          >
            <AppIcon name="arrow-left" color={palette.primary} size={20} />
          </Pressable>
          <Text accessibilityRole="header" style={styles.title}>
            Log a dose
          </Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.subHeaderText}>
            Scheduled for today at {formatClockTime(loggingDose.scheduledAt)}
          </Text>

          {med.error ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {med.error}
            </Text>
          ) : null}

          <View style={styles.logSummaryCard}>
            <Text style={styles.logMedName}>{loggingDose.medicationName}</Text>

            <View style={styles.logRow}>
              <Text style={styles.logRowLabel}>Current stock</Text>
              <Text style={styles.logRowValue}>
                {currentStock} {currentStock === 1 ? 'unit' : 'units'}
              </Text>
            </View>

            <View style={[styles.logRow, styles.logRowDivided]}>
              <Text style={styles.logRowLabel}>Stock after marking taken</Text>
              <Text style={styles.logRowValue}>
                {projectedStock} {projectedStock === 1 ? 'unit' : 'units'}
              </Text>
            </View>
          </View>

          <View style={styles.noticeCard}>
            <Text style={styles.noticeTitle}>Confirm only if taken</Text>
            <Text style={styles.noticeBody}>
              Marking this dose as taken records it in your history and uses{' '}
              {doseUnits === 1 ? 'one unit' : `${doseUnits} units`} from stock.
            </Text>
          </View>

          <View style={styles.choices}>
            <Button
              styles={styles}
              title="Skip dose"
              disabled={med.busy}
              onPress={async () => {
                await med.actOnDose(loggingDose.id, 'skipped');
                setLoggingDoseId(null);
              }}
            />
            <Button
              styles={styles}
              title="Snooze 15m"
              disabled={med.busy}
              onPress={async () => {
                await med.actOnDose(loggingDose.id, 'snoozed', 15);
                setLoggingDoseId(null);
              }}
            />
          </View>
        </ScrollView>

        <View style={styles.footerBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mark as taken"
            disabled={med.busy}
            onPress={async () => {
              await med.actOnDose(loggingDose.id, 'taken');
              setLoggingDoseId(null);
            }}
            style={({ pressed }) => [
              styles.ctaButton,
              pressed && styles.pressed,
              med.busy && styles.disabled,
            ]}
          >
            <Text style={styles.ctaButtonLabel}>
              {med.busy ? 'Recording…' : 'Mark as taken'}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancel"
            disabled={med.busy}
            onPress={() => setLoggingDoseId(null)}
            style={({ pressed }) => [
              styles.secondaryFullButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.secondaryFullLabel}>Cancel</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const nextScheduledDose = med.todayDoses.find(
    (d) => d.status === 'scheduled'
  );
  const lastTakenDose = [...med.todayDoses]
    .reverse()
    .find((d) => d.status === 'taken');

  const activeMeds = med.medications.filter((m) => m.isActive === 1);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to Home"
          disabled={med.busy}
          onPress={goBack}
          style={styles.backIconButton}
        >
          <AppIcon name="arrow-left" color={palette.primary} size={20} />
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>
          Medicine
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.subHeaderText}>{formatTodayDate()}</Text>

        {med.notificationPermission !== 'granted' ? (
          <View accessibilityRole="alert" style={styles.warningBox}>
            <Text style={styles.warningText}>
              Medication reminders are degraded
            </Text>
            <Text style={styles.muted}>
              Notifications are {med.notificationPermission}. Enable
              notifications so dose reminders can fire on this device.
            </Text>
            <Button
              styles={styles}
              title={
                med.notificationPermission === 'denied'
                  ? 'Open system settings'
                  : 'Enable notifications'
              }
              primary
              disabled={med.busy}
              onPress={() => {
                void med.enableReminders();
              }}
            />
          </View>
        ) : null}

        {med.busy ? (
          <ActivityIndicator
            accessibilityLabel="Updating medications"
            color={palette.primary}
          />
        ) : null}

        {med.error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {med.error}
          </Text>
        ) : null}

        {/* Hero Status Card matching Medicine.jpg & Dose taken.jpg */}
        <View style={styles.heroCard}>
          {nextScheduledDose ? (
            <>
              <Text style={styles.heroTitle}>
                {getTimeOfDayLabel(nextScheduledDose.scheduledAt)} dose due
              </Text>
              <Text style={styles.heroSubtitle}>
                {nextScheduledDose.medicationName} ·{' '}
                {formatClockTime(nextScheduledDose.scheduledAt)}
              </Text>
              <View style={styles.dueBadge}>
                <Text style={styles.dueBadgeText}>Due now</Text>
              </View>
            </>
          ) : lastTakenDose ? (
            <>
              <Text style={styles.heroTitle}>
                {getTimeOfDayLabel(lastTakenDose.scheduledAt)} dose taken
              </Text>
              <Text style={styles.heroSubtitle}>
                {lastTakenDose.medicationName} ·{' '}
                {formatClockTime(lastTakenDose.scheduledAt)}
              </Text>
              <View style={styles.takenBadge}>
                <Text style={styles.takenBadgeText}>Taken</Text>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.heroTitle}>No doses scheduled</Text>
              <Text style={styles.heroSubtitle}>
                Add a medication and schedule below to track daily doses.
              </Text>
            </>
          )}
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            Today
          </Text>

          {med.todayDoses.length === 0 ? (
            <View style={styles.stockCard}>
              <Text style={styles.muted}>No doses scheduled for today.</Text>
            </View>
          ) : (
            med.todayDoses.map((dose) => {
              const isScheduled = dose.status === 'scheduled';
              const dosePeriodTitle = `${getTimeOfDayLabel(dose.scheduledAt)} dose`;
              const statusText = formatDoseStatus(dose);

              return (
                <Pressable
                  key={dose.id}
                  accessibilityRole="button"
                  disabled={!isScheduled || med.busy}
                  onPress={() => {
                    if (isScheduled) setLoggingDoseId(dose.id);
                  }}
                  style={({ pressed }) => [
                    styles.doseCard,
                    pressed && isScheduled && styles.pressed,
                  ]}
                >
                  <View style={styles.doseIconTile}>
                    <AppIcon name="calendar" color={palette.primary} size={20} />
                  </View>

                  <View style={styles.doseTextWrap}>
                    <Text style={styles.rowTitle} numberOfLines={1}>
                      {dosePeriodTitle}
                    </Text>
                    <Text style={styles.muted} numberOfLines={1}>
                      {formatClockTime(dose.scheduledAt)} · {statusText}
                      {dose.status === 'scheduled' && dose.snoozeUntil
                        ? ` · Snoozed`
                        : ''}
                    </Text>
                  </View>

                  {isScheduled ? (
                    <AppIcon
                      name="chevron-right"
                      color={palette.muted}
                      size={18}
                    />
                  ) : null}
                </Pressable>
              );
            })
          )}
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            Stock
          </Text>

          {activeMeds.length === 0 ? (
            <View style={styles.stockCard}>
              <Text style={styles.muted}>
                Add a medication below to track units and refill alerts.
              </Text>
            </View>
          ) : (
            activeMeds.map((item) => (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                onPress={() => router.push('/medicine/inventory')}
                style={({ pressed }) => [
                  styles.stockCard,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.stockRow}>
                  <Text style={styles.stockName} numberOfLines={1}>
                    {item.displayName}
                  </Text>
                  <Text style={styles.stockCount}>
                    {item.stockUnits} {item.stockUnits === 1 ? 'unit' : 'units'}{' '}
                    left
                  </Text>
                </View>
                <Text style={styles.muted}>
                  {item.refillThreshold !== null
                    ? `Refill alert at ${item.refillThreshold} units.`
                    : 'Tap to manage stock & refill threshold.'}
                </Text>
              </Pressable>
            ))
          )}
        </View>

        <View style={styles.collapsibleCard}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setShowManage((open) => !open)}
            style={styles.collapsibleHeader}
          >
            <Text style={styles.rowTitle}>
              Manage medications, schedules & history
            </Text>
            <AppIcon
              name={showManage ? 'chevron-down' : 'chevron-right'}
              color={palette.muted}
              size={18}
            />
          </Pressable>

          {showManage ? (
            <View style={styles.collapsibleBody}>
              <Text style={styles.muted}>
                Personal tracking only. Follow your clinician&apos;s
                instructions.
              </Text>

              <View style={styles.choices}>
                <Button
                  styles={styles}
                  title="Dose history"
                  onPress={() => router.push('/medicine/history')}
                />
                <Button
                  styles={styles}
                  title="Inventory & refills"
                  onPress={() => router.push('/medicine/inventory')}
                />
              </View>

              {med.medications.length > 0 ? (
                <View style={styles.section}>
                  <Text style={styles.label}>
                    Medications ({med.medications.length})
                  </Text>
                  <View style={styles.group}>
                    {med.medications.map((item, index) => (
                      <View
                        key={item.id}
                        style={[styles.row, index > 0 && styles.dividedRow]}
                      >
                        <View style={styles.rowTop}>
                          <Text style={styles.rowTitle}>{item.displayName}</Text>
                          <Text style={styles.muted}>
                            {item.isActive ? 'Active' : 'Paused'}
                          </Text>
                        </View>
                        {item.strengthLabel || item.form ? (
                          <Text style={styles.muted}>
                            {[item.strengthLabel, item.form]
                              .filter(Boolean)
                              .join(' · ')}
                          </Text>
                        ) : null}
                        {item.instructions ? (
                          <Text style={styles.muted}>{item.instructions}</Text>
                        ) : null}
                        <Button
                          styles={styles}
                          title={
                            item.isActive
                              ? 'Pause medication'
                              : 'Resume medication'
                          }
                          disabled={med.busy}
                          onPress={() => {
                            void med.toggleMedication(
                              item.id,
                              item.isActive === 0
                            );
                          }}
                        />

                        {item.schedules.map((sched) => (
                          <View key={sched.id} style={styles.scheduleBox}>
                            <Text style={styles.label}>
                              {sched.doseLabel} ({sched.doseUnits} unit
                              {sched.doseUnits === 1 ? '' : 's'})
                            </Text>
                            <Text style={styles.muted}>
                              {formatScheduleRuleLabel(sched.scheduleRule)} ·
                              From {sched.startDate}
                              {sched.endDate ? ` to ${sched.endDate}` : ''}
                              {sched.isActive ? '' : ' · Paused'}
                            </Text>
                            <Button
                              styles={styles}
                              title={
                                sched.isActive
                                  ? 'Pause schedule'
                                  : 'Resume schedule'
                              }
                              disabled={med.busy}
                              onPress={() => {
                                void med.toggleSchedule(
                                  sched.id,
                                  sched.isActive === 0
                                );
                              }}
                            />
                          </View>
                        ))}
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              <View style={styles.form}>
                <Text style={styles.label}>New medication</Text>
                <Field
                  styles={styles}
                  label="Medication name"
                  value={med.displayName}
                  onChangeText={med.setDisplayName}
                  maxLength={120}
                  editable={!med.busy}
                />
                <Field
                  styles={styles}
                  label="Strength (optional, e.g., 500 mg)"
                  value={med.strengthLabel}
                  onChangeText={med.setStrengthLabel}
                  maxLength={60}
                  editable={!med.busy}
                />
                <Field
                  styles={styles}
                  label="Form (optional, e.g., Tablet)"
                  value={med.form}
                  onChangeText={med.setForm}
                  maxLength={60}
                  editable={!med.busy}
                />
                <Field
                  styles={styles}
                  label="Instructions (optional)"
                  value={med.instructions}
                  onChangeText={med.setInstructions}
                  maxLength={240}
                  editable={!med.busy}
                />
                <Button
                  styles={styles}
                  title="Save medication"
                  primary
                  disabled={med.busy || !med.displayName.trim()}
                  onPress={() => {
                    void med.addMedication();
                  }}
                />
              </View>

              {med.medications.length > 0 ? (
                <View style={styles.form}>
                  <Text style={styles.label}>Add schedule</Text>
                  <Choices
                    styles={styles}
                    label="Medication"
                    items={med.medications.map((item) => ({
                      id: item.id,
                      name: item.displayName,
                    }))}
                    value={med.selectedMedId}
                    onChange={med.setSelectedMedId}
                    disabled={med.busy}
                  />
                  <Field
                    styles={styles}
                    label="Dose label (e.g., 1 tablet)"
                    value={med.doseLabel}
                    onChangeText={med.setDoseLabel}
                    maxLength={120}
                    editable={!med.busy}
                  />
                  <Field
                    styles={styles}
                    label="Units per dose"
                    value={med.doseUnitsText}
                    onChangeText={med.setDoseUnitsText}
                    keyboardType="number-pad"
                    maxLength={4}
                    editable={!med.busy}
                  />
                  <Choices
                    styles={styles}
                    label="Frequency"
                    items={FREQUENCIES}
                    value={med.frequency}
                    onChange={med.setFrequency}
                    disabled={med.busy}
                  />
                  <Field
                    styles={styles}
                    label="Time (24h HH:MM)"
                    value={med.timeHHMM}
                    onChangeText={med.setTimeHHMM}
                    keyboardType="numbers-and-punctuation"
                    maxLength={5}
                    editable={!med.busy}
                  />
                  <Field
                    styles={styles}
                    label="Start date (YYYY-MM-DD)"
                    value={med.startDate}
                    onChangeText={med.setStartDate}
                    keyboardType="numbers-and-punctuation"
                    maxLength={10}
                    editable={!med.busy}
                  />
                  <Field
                    styles={styles}
                    label="End date (YYYY-MM-DD, optional)"
                    value={med.endDate}
                    onChangeText={med.setEndDate}
                    keyboardType="numbers-and-punctuation"
                    maxLength={10}
                    editable={!med.busy}
                  />
                  <Button
                    styles={styles}
                    title="Save schedule"
                    primary
                    disabled={med.busy || !med.selectedMedId}
                    onPress={() => {
                      void med.addSchedule();
                    }}
                  />
                </View>
              ) : null}
            </View>
          ) : null}
        </View>
      </ScrollView>

      {nextScheduledDose ? (
        <View style={styles.footerBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Log ${getTimeOfDayLabel(nextScheduledDose.scheduledAt).toLowerCase()} dose`}
            disabled={med.busy}
            onPress={() => setLoggingDoseId(nextScheduledDose.id)}
            style={({ pressed }) => [
              styles.ctaButton,
              pressed && styles.pressed,
              med.busy && styles.disabled,
            ]}
          >
            <Text style={styles.ctaButtonLabel}>
              Log {getTimeOfDayLabel(nextScheduledDose.scheduledAt).toLowerCase()}{' '}
              dose
            </Text>
          </Pressable>
        </View>
      ) : null}
    </SafeAreaView>
  );
}
