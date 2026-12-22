import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import {
  formatMinorToMoney,
  parseMoneyInputToMinor,
} from '../logic/finance/moneyMath';
import { scaleFontSize } from '../styles/theme';

const SPLIT_PRESETS = [
  { id: '50-30-20', label: '50 / 30 / 20', needs: 50, wants: 30, savings: 20 },
  { id: '60-20-20', label: '60 / 20 / 20', needs: 60, wants: 20, savings: 20 },
  { id: '70-20-10', label: '70 / 20 / 10', needs: 70, wants: 20, savings: 10 },
  { id: '40-30-30', label: '40 / 30 / 30', needs: 40, wants: 30, savings: 30 },
] as const;

export function CalculatorSplitTab({ currency }: { currency: string }) {
  const { palette, isDark, preferences } = usePreferences();
  const [splitInput, setSplitInput] = useState('3000');
  const [presetId, setPresetId] =
    useState<(typeof SPLIT_PRESETS)[number]['id']>('50-30-20');

  const fieldBg = isDark ? '#1A1328' : '#F4F0FA';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const activePreset =
    SPLIT_PRESETS.find((p) => p.id === presetId) ?? SPLIT_PRESETS[0];

  const parsedSplit = parseMoneyInputToMinor(splitInput, true, currency);
  const splitMinor = parsedSplit.ok ? parsedSplit.data : 0;
  const needsMinor = Math.round((splitMinor * activePreset.needs) / 100);
  const wantsMinor = Math.round((splitMinor * activePreset.wants) / 100);
  const savingsMinor = Math.max(0, splitMinor - needsMinor - wantsMinor);

  const buckets = [
    {
      label: 'Needs',
      hint: 'Bills, food, transport & essentials',
      pct: activePreset.needs,
      minor: needsMinor,
      color: '#7525D8',
    },
    {
      label: 'Wants',
      hint: 'Dining out, shopping & leisure',
      pct: activePreset.wants,
      minor: wantsMinor,
      color: isDark ? '#60A5FA' : '#2563EB',
    },
    {
      label: 'Savings',
      hint: 'Emergency fund & future goals',
      pct: activePreset.savings,
      minor: savingsMinor,
      color: isDark ? '#4ADE80' : '#15803D',
    },
  ];

  return (
    <View style={styles.wrap}>
      <View style={styles.hero}>
        <Text style={[styles.heroLabel, { fontSize: size(11) }]}>
          BUDGET SPLIT · {activePreset.label}
        </Text>
        <Text style={[styles.heroAmount, { fontSize: size(34) }]}>
          {formatMinorToMoney(splitMinor, currency)}
        </Text>
        <View style={styles.ratioTrack}>
          <View style={[styles.ratioSeg, { flex: activePreset.needs, backgroundColor: '#C084FC' }]} />
          <View style={[styles.ratioSeg, { flex: activePreset.wants, backgroundColor: '#60A5FA' }]} />
          <View style={[styles.ratioSeg, { flex: activePreset.savings, backgroundColor: '#4ADE80' }]} />
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <View style={styles.field}>
          <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>
            INCOME OR ALLOWANCE ({currency})
          </Text>
          <TextInput
            value={splitInput}
            onChangeText={setSplitInput}
            placeholder="3000"
            placeholderTextColor={palette.muted}
            keyboardType="decimal-pad"
            style={[styles.input, { backgroundColor: fieldBg, color: palette.text, fontSize: size(16) }]}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>
            SPLIT RULE
          </Text>
          <View style={styles.chips}>
            {SPLIT_PRESETS.map((p) => {
              const active = p.id === presetId;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => setPresetId(p.id)}
                  style={[styles.chip, { backgroundColor: active ? '#2B0D4F' : fieldBg }]}
                >
                  <Text style={[styles.chipText, { color: active ? '#FFFFFF' : palette.text, fontSize: size(12) }]}>
                    {p.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      <View style={[styles.groupCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        {buckets.map((bucket, idx) => (
          <View key={bucket.label}>
            {idx > 0 ? (
              <View style={[styles.divider, { borderTopColor: palette.border }]} />
            ) : null}
            <View style={styles.bucketRow}>
              <View style={[styles.dotBadge, { backgroundColor: `${bucket.color}22` }]}>
                <View style={[styles.dot, { backgroundColor: bucket.color }]} />
              </View>
              <View style={styles.bucketMeta}>
                <Text style={[styles.bucketLabel, { color: palette.text, fontSize: size(14) }]}>
                  {bucket.label} · {bucket.pct}%
                </Text>
                <Text style={[styles.bucketHint, { color: palette.muted, fontSize: size(12) }]} numberOfLines={1}>
                  {bucket.hint}
                </Text>
              </View>
              <Text style={[styles.bucketAmount, { color: bucket.color, fontSize: size(15) }]}>
                {formatMinorToMoney(bucket.minor, currency)}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  hero: { backgroundColor: '#2B0D4F', borderRadius: 22, padding: 18, gap: 12 },
  heroLabel: { color: 'rgba(255,255,255,0.68)', fontWeight: '700', letterSpacing: 0.7 },
  heroAmount: { color: '#FFFFFF', fontWeight: '800', letterSpacing: -0.8, fontVariant: ['tabular-nums'] },
  ratioTrack: { flexDirection: 'row', height: 8, borderRadius: 4, overflow: 'hidden', gap: 3 },
  ratioSeg: { borderRadius: 4 },
  card: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 14 },
  field: { gap: 6 },
  label: { fontWeight: '700', letterSpacing: 0.7 },
  input: { borderRadius: 12, paddingHorizontal: 12, minHeight: 48, fontWeight: '800', fontVariant: ['tabular-nums'] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  chipText: { fontWeight: '700' },
  groupCard: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, marginLeft: 56 },
  bucketRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 14 },
  dotBadge: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  bucketMeta: { flex: 1, gap: 2 },
  bucketLabel: { fontWeight: '700' },
  bucketHint: { fontWeight: '500' },
  bucketAmount: { fontWeight: '800', fontVariant: ['tabular-nums'] },
});
