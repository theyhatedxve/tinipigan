import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { BellRing, Check, ChevronDown, Clock, Package, Pill, Utensils } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import {
  formatMedicineClock, MEDICINE_DOSE_OPTIONS, MEDICINE_FORMS, MEDICINE_FREQUENCIES,
  MEDICINE_INTERVAL_OPTIONS, parseMedicineClock, type MedicineFormKind,
} from '../logic/medicine/medicineFormOptions';
import type { ScheduleFrequency } from '../logic/medicine/medicineRules';
import { triggerHaptic } from '../logic/utils/haptics';
import { scaleFontSize } from '../styles/theme';
import { AnchoredDropdownMenu, type DropdownAnchor } from './AnchoredDropdownMenu';
import { AppDialog } from './AppDialog';
import { SimpleClockPickerModal, formatDisplayTime } from './DateTimePickerModals';

export type MedicineFormSheetProps = {
  visible: boolean; editing: boolean; name: string; strength: string; form: string;
  stock: string; threshold: string; doseLabel: string; time: string; time2: string; time3: string;
  freq: ScheduleFrequency; instructions: string; error: string | null; saving: boolean;
  onChangeName: (v: string) => void; onChangeStrength: (v: string) => void;
  onChangeForm: (v: string) => void; onChangeStock: (v: string) => void;
  onChangeThreshold: (v: string) => void; onChangeDoseLabel: (v: string) => void;
  onChangeTime: (v: string) => void; onChangeTime2: (v: string) => void; onChangeTime3: (v: string) => void;
  onChangeFreq: (v: ScheduleFrequency) => void; onChangeInstructions: (v: string) => void;
  onClose: () => void; onSave: () => void;
};

export function MedicineFormSheet(p: MedicineFormSheetProps) {
  const { palette, isDark, preferences } = usePreferences();
  const [clockTarget, setClockTarget] = useState<1 | 2 | 3 | null>(null);
  const [menuKind, setMenuKind] = useState<'dose' | 'interval' | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<DropdownAnchor | null>(null);
  const doseRef = useRef<ComponentRef<typeof View>>(null);
  const intervalRef = useRef<ComponentRef<typeof View>>(null);

  const softBg = isDark ? '#1A1328' : '#F4F0FA';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const activeForm: MedicineFormKind = p.form === 'Capsule' ? 'Capsule' : 'Tablet';
  const doseChoices = MEDICINE_DOSE_OPTIONS[activeForm];
  const unitPlural = activeForm === 'Capsule' ? 'capsules' : 'tablets';
  const freqLabel = MEDICINE_FREQUENCIES.find((f) => f.id === p.freq)?.label ?? 'Once a Day';
  const canSave = !p.saving && p.name.trim().length > 0;

  const doseRows = [
    { slot: 1 as const, short: '1st', value: p.time, onChange: p.onChangeTime },
    ...(p.freq === 'twice_daily' || p.freq === 'thrice_daily' ? [{ slot: 2 as const, short: '2nd', value: p.time2, onChange: p.onChangeTime2 }] : []),
    ...(p.freq === 'thrice_daily' ? [{ slot: 3 as const, short: '3rd', value: p.time3, onChange: p.onChangeTime3 }] : []),
  ];

  const activeClock = clockTarget ? doseRows.find((r) => r.slot === clockTarget) : null;
  const clockParsed = parseMedicineClock(activeClock?.value ?? p.time);

  function selectForm(next: MedicineFormKind) {
    triggerHaptic('selection');
    p.onChangeForm(next);
    p.onChangeDoseLabel(next === 'Capsule' ? '1 capsule' : '1 tablet');
    setMenuKind(null);
  }

  function openAnchoredMenu(kind: 'dose' | 'interval') {
    triggerHaptic('light');
    const node = kind === 'dose' ? doseRef.current : intervalRef.current;
    node?.measureInWindow((x, y, width, height) => {
      setMenuAnchor({ x, y, width, height });
      setMenuKind(kind);
    });
  }

  return (
    <>
      <AppDialog visible={p.visible} onClose={p.onClose} variant="sheet"
        title={p.editing ? 'Edit medicine' : 'Add medicine'} subtitle="Track doses, reminders, and local stock" maxHeightPct="92%"
        footer={
          <>
            <Pressable onPress={p.onClose} style={({ pressed }) => [styles.secondaryBtn, { backgroundColor: softBg }, pressed && styles.pressed]}>
              <Text style={[styles.secondaryText, { color: palette.text, fontSize: size(14) }]}>Cancel</Text>
            </Pressable>
            <Pressable disabled={!canSave} onPress={p.onSave}
              style={({ pressed }) => [styles.primaryBtn, { backgroundColor: canSave ? palette.primary : softBg }, pressed && styles.pressed]}>
              <Text style={[styles.primaryText, { color: canSave ? palette.primaryText : palette.muted, fontSize: size(14) }]}>
                {p.saving ? 'Saving…' : p.editing ? 'Save changes' : 'Save medicine'}
              </Text>
            </Pressable>
          </>
        }>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={[styles.heroCard, { backgroundColor: softBg, borderColor: palette.border }]}>
            <View style={[styles.heroIcon, { backgroundColor: palette.primary }]}>
              <Pill size={20} color={palette.primaryText} strokeWidth={2.2} />
            </View>
            <View style={styles.heroInputCol}>
              <TextInput value={p.name} onChangeText={p.onChangeName} placeholder="Medicine name (e.g. Losartan)"
                placeholderTextColor={palette.muted} style={[styles.heroInput, { color: palette.text, fontSize: size(17) }]} maxLength={120} />
              <Text style={[styles.heroMeta, { color: palette.muted, fontSize: size(11) }]} numberOfLines={1}>
                {p.doseLabel || doseChoices[1]} · {freqLabel}{p.instructions ? ` · ${p.instructions}` : ''}
              </Text>
            </View>
          </View>

          {/* Dosage Section */}
          <View style={styles.section}>
            <Text style={[styles.eyebrow, { color: palette.muted, fontSize: size(10) }]}>FORM &amp; DOSAGE</Text>
            <View style={styles.formRow}>
              {MEDICINE_FORMS.map((f) => {
                const active = activeForm === f;
                return (
                  <Pressable key={f} onPress={() => selectForm(f)}
                    style={[styles.formTile, { backgroundColor: active ? palette.primaryLight : softBg, borderColor: active ? palette.primary : palette.border }]}>
                    <Pill size={16} color={active ? palette.primary : palette.muted} strokeWidth={2.2} />
                    <Text style={[styles.formTileText, { color: active ? palette.primary : palette.text, fontSize: size(13) }]}>{f}</Text>
                    {active ? <Check size={14} color={palette.primary} strokeWidth={2.8} /> : null}
                  </Pressable>
                );
              })}
            </View>

            <View style={[styles.card, { backgroundColor: softBg, borderColor: palette.border }]}>
              <View style={styles.twoCol}>
                <View style={styles.colField}>
                  <Text style={[styles.fieldLabel, { color: palette.muted, fontSize: size(11) }]}>Strength</Text>
                  <TextInput value={p.strength} onChangeText={p.onChangeStrength} placeholder="500mg" placeholderTextColor={palette.muted}
                    style={[styles.colInput, { color: palette.text, fontSize: size(15) }]} />
                </View>
                <View style={[styles.vDivider, { borderLeftColor: palette.border }]} />
                <View ref={doseRef} collapsable={false} style={styles.colField}>
                  <Pressable accessibilityRole="button" onPress={() => openAnchoredMenu('dose')}>
                    <Text style={[styles.fieldLabel, { color: palette.muted, fontSize: size(11) }]}>Dose per take</Text>
                    <View style={styles.dropTrigger}>
                      <Text style={[styles.colInput, { color: palette.primary, fontSize: size(14) }]} numberOfLines={1}>
                        {p.doseLabel || doseChoices[1]}
                      </Text>
                      <ChevronDown size={16} color={palette.primary} />
                    </View>
                  </Pressable>
                </View>
              </View>
            </View>
          </View>

          {/* Schedule & Timing Section */}
          <View style={styles.section}>
            <Text style={[styles.eyebrow, { color: palette.muted, fontSize: size(10) }]}>SCHEDULE &amp; INTERVAL</Text>
            <View style={[styles.card, { backgroundColor: softBg, borderColor: palette.border }]}>
              <View style={styles.pad12}>
                <View style={[styles.segTrack, { backgroundColor: palette.surface }]}>
                  {MEDICINE_FREQUENCIES.map((freq) => {
                    const active = p.freq === freq.id;
                    return (
                      <Pressable key={freq.id} onPress={() => { triggerHaptic('selection'); p.onChangeFreq(freq.id); }}
                        style={[styles.segPill, active && { backgroundColor: palette.primary }]}>
                        <Text style={[styles.segText, { color: active ? palette.primaryText : palette.muted, fontSize: size(11) }]} numberOfLines={1}>
                          {freq.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={styles.doseChipRow}>
                  {doseRows.map((row) => {
                    const parsed = parseMedicineClock(row.value);
                    return (
                      <Pressable key={row.slot} accessibilityRole="button" onPress={() => { triggerHaptic('light'); setClockTarget(row.slot); }}
                        style={[styles.doseChip, { backgroundColor: palette.surface, borderColor: `${palette.primary}40` }]}>
                        <Clock size={13} color={palette.primary} strokeWidth={2.2} />
                        <View>
                          <Text style={[styles.doseChipLabel, { color: palette.muted, fontSize: size(10) }]}>{row.short} dose</Text>
                          <Text style={[styles.doseChipTime, { color: palette.text, fontSize: size(13) }]}>
                            {formatDisplayTime(parsed.h, parsed.m)}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={[styles.divider, { borderTopColor: palette.border }]} />
              <View ref={intervalRef} collapsable={false}>
                <Pressable accessibilityRole="button" onPress={() => openAnchoredMenu('interval')} style={styles.intervalRow}>
                  <View style={styles.intervalLeft}>
                    <Utensils size={15} color={palette.primary} strokeWidth={2.1} />
                    <Text style={[styles.intervalLabel, { color: palette.text, fontSize: size(13) }]}>When to take</Text>
                  </View>
                  <View style={[styles.intervalPill, { backgroundColor: palette.primaryLight }]}>
                    <Text style={[styles.intervalVal, { color: palette.primary, fontSize: size(12) }]}>
                      {p.instructions || 'Choose'}
                    </Text>
                    <ChevronDown size={14} color={palette.primary} />
                  </View>
                </Pressable>
              </View>
            </View>
          </View>

          {/* Inventory Section */}
          <View style={styles.section}>
            <Text style={[styles.eyebrow, { color: palette.muted, fontSize: size(10) }]}>STOCK &amp; REFILL ALERT</Text>
            <View style={[styles.card, { backgroundColor: softBg, borderColor: palette.border }]}>
              <View style={styles.twoCol}>
                <View style={styles.colField}>
                  <View style={styles.iconLabel}>
                    <Package size={13} color={palette.primary} strokeWidth={2.2} />
                    <Text style={[styles.fieldLabel, { color: palette.muted, fontSize: size(11) }]}>Stock left ({unitPlural})</Text>
                  </View>
                  <TextInput value={p.stock} onChangeText={p.onChangeStock} placeholder="30" placeholderTextColor={palette.muted}
                    keyboardType="number-pad" style={[styles.colInput, styles.num, { color: palette.text, fontSize: size(19) }]} />
                </View>
                <View style={[styles.vDivider, { borderLeftColor: palette.border }]} />
                <View style={styles.colField}>
                  <View style={styles.iconLabel}>
                    <BellRing size={13} color={palette.primary} strokeWidth={2.2} />
                    <Text style={[styles.fieldLabel, { color: palette.muted, fontSize: size(11) }]}>Buy alert at</Text>
                  </View>
                  <TextInput value={p.threshold} onChangeText={p.onChangeThreshold} placeholder="5" placeholderTextColor={palette.muted}
                    keyboardType="number-pad" style={[styles.colInput, styles.num, { color: palette.text, fontSize: size(19) }]} />
                </View>
              </View>
            </View>
          </View>

          {p.error ? (
            <View style={[styles.errorBox, { backgroundColor: isDark ? '#351420' : '#FEECEC' }]}>
              <Text style={{ color: isDark ? '#FB7185' : '#BE123C', fontWeight: '600', fontSize: size(12) }}>{p.error}</Text>
            </View>
          ) : null}
        </ScrollView>
      </AppDialog>

      <AnchoredDropdownMenu
        visible={menuKind !== null}
        anchor={menuAnchor}
        options={menuKind === 'dose' ? doseChoices : MEDICINE_INTERVAL_OPTIONS}
        selected={menuKind === 'dose' ? p.doseLabel : p.instructions}
        onSelect={(val) => {
          if (menuKind === 'dose') p.onChangeDoseLabel(val);
          else p.onChangeInstructions(val);
        }}
        onClose={() => setMenuKind(null)}
      />

      <SimpleClockPickerModal visible={clockTarget !== null} hour24={clockParsed.h} minute={clockParsed.m}
        onSelect={(nh, nm) => activeClock?.onChange(formatMedicineClock(nh, nm))} onClose={() => setClockTarget(null)} />
    </>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 18, paddingBottom: 16, gap: 16 },
  heroCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 12 },
  heroIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  heroInputCol: { flex: 1, gap: 2 },
  heroInput: { fontWeight: '800', letterSpacing: -0.2, paddingVertical: 2 },
  heroMeta: { fontWeight: '600' },
  section: { gap: 8 },
  eyebrow: { fontWeight: '800', letterSpacing: 0.9, paddingHorizontal: 2 },
  formRow: { flexDirection: 'row', gap: 10 },
  formTile: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, minHeight: 46, borderRadius: 14, borderWidth: 1.4 },
  formTileText: { fontWeight: '700' },
  card: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  pad12: { padding: 12, gap: 10 },
  twoCol: { flexDirection: 'row', alignItems: 'stretch' },
  colField: { flex: 1, paddingHorizontal: 14, paddingVertical: 11, gap: 3 },
  iconLabel: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  fieldLabel: { fontWeight: '700' },
  vDivider: { borderLeftWidth: StyleSheet.hairlineWidth },
  divider: { borderTopWidth: StyleSheet.hairlineWidth },
  colInput: { fontWeight: '700', paddingVertical: 2 },
  num: { fontVariant: ['tabular-nums'], fontWeight: '800' },
  dropTrigger: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  segTrack: { flexDirection: 'row', borderRadius: 12, padding: 3, gap: 3 },
  segPill: { flex: 1, minHeight: 36, borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  segText: { fontWeight: '700' },
  doseChipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  doseChip: { flexGrow: 1, flexBasis: '30%', flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  doseChipLabel: { fontWeight: '600' },
  doseChipTime: { fontWeight: '800', fontVariant: ['tabular-nums'] },
  intervalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, minHeight: 50 },
  intervalLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  intervalLabel: { fontWeight: '700' },
  intervalPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  intervalVal: { fontWeight: '700' },
  errorBox: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  secondaryBtn: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontWeight: '700' },
  primaryBtn: { flex: 1.4, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontWeight: '800' },
  pressed: { opacity: 0.74 },
});
