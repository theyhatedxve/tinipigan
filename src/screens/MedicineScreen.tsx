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

import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { formatClockTime } from '../logic/medicine/doseRepository';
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
      <Text style={styles.actionLabel}>{title}</Text>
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
        {items.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: value === item.id, disabled }}
            disabled={disabled}
            onPress={() => onChange(item.id)}
            style={[
              styles.choice,
              value === item.id && styles.selected,
              disabled && styles.disabled,
            ]}
          >
            <Text style={styles.actionLabel}>{item.name}</Text>
          </Pressable>
        ))}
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
  const { palette, preferences } = usePreferences();
  const styles = getMedicineStyles(palette, preferences.largeText);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Button
          styles={styles}
          title="Back"
          onPress={goBack}
          disabled={med.busy}
        />
        <Text accessibilityRole="header" style={styles.title}>
          Medicine
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <Text style={styles.muted}>
          Personal tracking only. Follow your clinician&apos;s instructions.
        </Text>

        {med.notificationPermission !== 'granted' ? (
          <View accessibilityRole="alert" style={styles.warningBox}>
            <Text style={styles.warningText}>
              Medication reminders are degraded
            </Text>
            <Text style={styles.muted}>
              Notifications are currently {med.notificationPermission}. Enable
              notifications so dose reminders can fire. Android battery savers
              or force-stop can still delay local alarms until you reopen the app.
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

        {med.message ? (
          <Text accessibilityLiveRegion="polite" style={styles.muted}>
            {med.message}
          </Text>
        ) : null}

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            Today&apos;s doses ({med.todayDoses.length})
          </Text>
          {med.todayDoses.length === 0 ? (
            <Text style={styles.muted}>No doses scheduled for today.</Text>
          ) : (
            <View style={styles.group}>
              {med.todayDoses.map((dose, index) => (
                <View
                  key={dose.id}
                  style={[styles.row, index > 0 && styles.dividedRow]}
                >
                  <View style={styles.rowTop}>
                    <Text style={styles.rowTitle}>{dose.medicationName}</Text>
                    <Text style={styles.label}>
                      {formatClockTime(dose.scheduledAt)}
                    </Text>
                  </View>
                  <Text style={styles.muted}>
                    {dose.doseLabel} · Status: {dose.status}
                    {dose.status === 'scheduled' && dose.snoozeUntil
                      ? ` · Snoozed until ${formatClockTime(dose.snoozeUntil)}`
                      : ''}
                  </Text>
                  {dose.status === 'scheduled' ? (
                    <View style={styles.choices}>
                      <Button
                        styles={styles}
                        title="Taken"
                        primary
                        disabled={med.busy}
                        onPress={() => {
                          void med.actOnDose(dose.id, 'taken');
                        }}
                      />
                      <Button
                        styles={styles}
                        title="Skip"
                        disabled={med.busy}
                        onPress={() => {
                          void med.actOnDose(dose.id, 'skipped');
                        }}
                      />
                      <Button
                        styles={styles}
                        title="Snooze 15m"
                        disabled={med.busy}
                        onPress={() => {
                          void med.actOnDose(dose.id, 'snoozed', 15);
                        }}
                      />
                    </View>
                  ) : null}
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            Medications ({med.medications.length})
          </Text>
          {med.medications.length === 0 ? (
            <Text style={styles.muted}>Add a medication below to create schedules.</Text>
          ) : (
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
                      {[item.strengthLabel, item.form].filter(Boolean).join(' · ')}
                    </Text>
                  ) : null}
                  {item.instructions ? (
                    <Text style={styles.muted}>{item.instructions}</Text>
                  ) : null}
                  <Text style={styles.muted}>Stock on hand: {item.stockUnits}</Text>

                  <Button
                    styles={styles}
                    title={item.isActive ? 'Pause medication' : 'Resume medication'}
                    disabled={med.busy}
                    onPress={() => {
                      void med.toggleMedication(item.id, item.isActive === 0);
                    }}
                  />

                  {item.schedules.map((sched) => (
                    <View key={sched.id} style={styles.scheduleBox}>
                      <Text style={styles.label}>
                        {sched.doseLabel} ({sched.doseUnits} unit
                        {sched.doseUnits === 1 ? '' : 's'})
                      </Text>
                      <Text style={styles.muted}>
                        {formatScheduleRuleLabel(sched.scheduleRule)} · From {sched.startDate}
                        {sched.endDate ? ` to ${sched.endDate}` : ''}
                        {sched.isActive ? '' : ' · Paused'}
                      </Text>
                      <Button
                        styles={styles}
                        title={sched.isActive ? 'Pause schedule' : 'Resume schedule'}
                        disabled={med.busy}
                        onPress={() => {
                          void med.toggleSchedule(sched.id, sched.isActive === 0);
                        }}
                      />
                    </View>
                  ))}
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.form}>
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            New medication
          </Text>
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
            <Text accessibilityRole="header" style={styles.sectionHeading}>
              Add schedule
            </Text>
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
      </ScrollView>
    </SafeAreaView>
  );
}
