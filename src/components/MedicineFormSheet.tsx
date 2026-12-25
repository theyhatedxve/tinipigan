import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Clock, Pill } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import type { ScheduleFrequency } from '../logic/medicine/medicineRules';
import { scaleFontSize } from '../styles/theme';
import { AppDialog } from './AppDialog';
import { AppIcon } from './AppIcon';
import { SimpleClockPickerModal, formatDisplayTime } from './DateTimePickerModals';

const FREQUENCIES: { id: ScheduleFrequency; label: string }[] = [
  { id: 'daily', label: 'Daily' },
  { id: 'twice_daily', label: 'Twice daily' },
  { id: 'weekly', label: 'Weekly' },
];
const FORMS = ['Tablet', 'Capsule', 'Syrup', 'Drops'] as const;

function parseTimeHHMM(raw: string): { h: number; m: number } {
  const match = raw.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return { h: 8, m: 0 };
  return { h: Math.min(23, Math.max(0, Number(match[1]))), m: Math.min(59, Math.max(0, Number(match[2]))) };
}

function toHHMM(h: number, m: number): string {
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export type MedicineFormSheetProps = {
  visible: boolean;
  editing: boolean;
  name: string;
  strength: string;
  form: string;
  stock: string;
  threshold: string;
  doseLabel: string;
  time: string;
  freq: ScheduleFrequency;
  instructions: string;
  error: string | null;
  saving: boolean;
  onChangeName: (v: string) => void;
  onChangeStrength: (v: string) => void;
  onChangeForm: (v: string) => void;
  onChangeStock: (v: string) => void;
  onChangeThreshold: (v: string) => void;
  onChangeDoseLabel: (v: string) => void;
  onChangeTime: (v: string) => void;
  onChangeFreq: (v: ScheduleFrequency) => void;
  onChangeInstructions: (v: string) => void;
  onClose: () => void;
  onSave: () => void;
};

export function MedicineFormSheet(p: MedicineFormSheetProps) {
  const { palette, isDark, preferences } = usePreferences();
  const [clockOpen, setClockOpen] = useState(false);
  const softBg = isDark ? '#1A1328' : '#F4F0FA';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const { h, m } = parseTimeHHMM(p.time);
  const canSave = !p.saving && p.name.trim().length > 0;

  return (
    <>
      <AppDialog
        visible={p.visible}
        onClose={p.onClose}
        variant="sheet"
        title={p.editing ? 'Edit medicine' : 'New medicine'}
        maxHeightPct="92%"
        footer={
          <>
            <Pressable onPress={p.onClose} style={({ pressed }) => [styles.secondaryBtn, { backgroundColor: softBg }, pressed && styles.pressed]}>
              <Text style={[styles.secondaryText, { color: palette.text, fontSize: size(14) }]}>Cancel</Text>
            </Pressable>
            <Pressable disabled={!canSave} onPress={p.onSave}
              style={({ pressed }) => [styles.primaryBtn, { backgroundColor: canSave ? palette.primary : softBg }, pressed && styles.pressed]}>
              <Text style={[styles.primaryText, { color: canSave ? '#FFFFFF' : palette.muted, fontSize: size(14) }]}>
                {p.saving ? 'Saving…' : p.editing ? 'Save changes' : 'Save medicine'}
              </Text>
            </Pressable>
          </>
        }
      >
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={[styles.nameBar, { backgroundColor: softBg }]}>
            <View style={[styles.nameIcon, { backgroundColor: palette.primaryLight }]}>
              <Pill size={18} color={palette.primary} strokeWidth={2.1} />
            </View>
            <TextInput
              value={p.name}
              onChangeText={p.onChangeName}
              placeholder="Medicine name (e.g. Losartan)"
              placeholderTextColor={palette.muted}
              style={[styles.nameInput, { color: palette.text, fontSize: size(16) }]}
              maxLength={120}
            />
          </View>

          <View style={[styles.group, { backgroundColor: softBg }]}>
            <View style={styles.groupPad}>
              <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>Form</Text>
              <View style={[styles.segTrack, { backgroundColor: palette.surface }]}>
                {FORMS.map((f) => {
                  const active = p.form === f;
                  return (
                    <Pressable key={f} onPress={() => p.onChangeForm(f)}
                      style={[styles.segPill, active && { backgroundColor: palette.primary }]}>
                      <Text style={[styles.segText, { color: active ? palette.primaryText : palette.muted, fontSize: size(12) }]}>{f}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
            <View style={[styles.divider, { borderTopColor: palette.border }]} />
            <View style={styles.twoCol}>
              <View style={styles.colField}>
                <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>Strength</Text>
                <TextInput value={p.strength} onChangeText={p.onChangeStrength} placeholder="500mg" placeholderTextColor={palette.muted}
                  style={[styles.colInput, { color: palette.text, fontSize: size(15) }]} />
              </View>
              <View style={[styles.vDivider, { borderLeftColor: palette.border }]} />
              <View style={styles.colField}>
                <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>Dose</Text>
                <TextInput value={p.doseLabel} onChangeText={p.onChangeDoseLabel} placeholder="1 tablet" placeholderTextColor={palette.muted}
                  style={[styles.colInput, { color: palette.text, fontSize: size(15) }]} />
              </View>
            </View>
          </View>

          <View style={[styles.group, { backgroundColor: softBg }]}>
            <View style={styles.groupPad}>
              <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>Schedule</Text>
              <View style={[styles.segTrack, { backgroundColor: palette.surface }]}>
                {FREQUENCIES.map((freq) => {
                  const active = p.freq === freq.id;
                  return (
                    <Pressable key={freq.id} onPress={() => p.onChangeFreq(freq.id)}
                      style={[styles.segPill, active && { backgroundColor: palette.primary }]}>
                      <Text style={[styles.segText, { color: active ? palette.primaryText : palette.muted, fontSize: size(12) }]}>{freq.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
            <View style={[styles.divider, { borderTopColor: palette.border }]} />
            <Pressable accessibilityRole="button" accessibilityLabel="Pick reminder time" onPress={() => setClockOpen(true)} style={styles.timeRow}>
              <View style={styles.timeLeft}>
                <Clock size={16} color={palette.primary} strokeWidth={2.1} />
                <Text style={[styles.timeLabel, { color: palette.text, fontSize: size(14) }]}>Reminder time</Text>
              </View>
              <View style={styles.timeRight}>
                <Text style={[styles.timeVal, { color: palette.primary, fontSize: size(14) }]}>{formatDisplayTime(h, m)}</Text>
                <AppIcon name="chevron-right" size={16} color={palette.muted} />
              </View>
            </Pressable>
          </View>

          <View style={[styles.group, { backgroundColor: softBg }]}>
            <View style={styles.twoCol}>
              <View style={styles.colField}>
                <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>Stock left</Text>
                <TextInput value={p.stock} onChangeText={p.onChangeStock} placeholder="30" placeholderTextColor={palette.muted}
                  keyboardType="number-pad" style={[styles.colInput, styles.num, { color: palette.text, fontSize: size(18) }]} />
              </View>
              <View style={[styles.vDivider, { borderLeftColor: palette.border }]} />
              <View style={styles.colField}>
                <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>Buy alert at</Text>
                <TextInput value={p.threshold} onChangeText={p.onChangeThreshold} placeholder="5" placeholderTextColor={palette.muted}
                  keyboardType="number-pad" style={[styles.colInput, styles.num, { color: palette.text, fontSize: size(18) }]} />
              </View>
            </View>
          </View>

          <TextInput
            value={p.instructions}
            onChangeText={p.onChangeInstructions}
            placeholder="Instructions (optional, e.g. after meals)"
            placeholderTextColor={palette.muted}
            style={[styles.noteInput, { backgroundColor: softBg, color: palette.text, fontSize: size(14) }]}
          />

          {p.error ? (
            <View style={[styles.errorBox, { backgroundColor: isDark ? '#351420' : '#FEECEC' }]}>
              <Text style={{ color: isDark ? '#FB7185' : '#BE123C', fontWeight: '600', fontSize: size(12) }}>{p.error}</Text>
            </View>
          ) : null}
        </ScrollView>
      </AppDialog>

      <SimpleClockPickerModal visible={clockOpen} hour24={h} minute={m}
        onSelect={(nh, nm) => p.onChangeTime(toHHMM(nh, nm))} onClose={() => setClockOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 18, paddingBottom: 14, gap: 12 },
  nameBar: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, paddingHorizontal: 12, minHeight: 54 },
  nameIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  nameInput: { flex: 1, fontWeight: '700', paddingVertical: 10 },
  group: { borderRadius: 16, overflow: 'hidden' },
  groupPad: { padding: 12, gap: 8 },
  label: { fontWeight: '700' },
  segTrack: { flexDirection: 'row', borderRadius: 11, padding: 3, gap: 3 },
  segPill: { flex: 1, minHeight: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  segText: { fontWeight: '700' },
  divider: { borderTopWidth: StyleSheet.hairlineWidth },
  twoCol: { flexDirection: 'row', alignItems: 'stretch' },
  colField: { flex: 1, paddingHorizontal: 14, paddingVertical: 11, gap: 2 },
  vDivider: { borderLeftWidth: StyleSheet.hairlineWidth },
  colInput: { fontWeight: '700', paddingVertical: 2 },
  num: { fontVariant: ['tabular-nums'], fontWeight: '800' },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, minHeight: 50 },
  timeLeft: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  timeLabel: { fontWeight: '600' },
  timeRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  timeVal: { fontWeight: '800', fontVariant: ['tabular-nums'] },
  noteInput: { borderRadius: 14, paddingHorizontal: 14, minHeight: 46, fontWeight: '500' },
  errorBox: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  secondaryBtn: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontWeight: '700' },
  primaryBtn: { flex: 1.4, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontWeight: '800' },
  pressed: { opacity: 0.74 },
});
