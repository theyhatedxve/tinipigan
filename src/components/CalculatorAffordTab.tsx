import { router } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Calculator } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import {
  DEFAULT_CURRENCY_CODE,
  formatMinorToMoney,
} from '../logic/finance/moneyMath';
import type { useSpendingCalculator } from '../logic/finance/useSpendingCalculator';
import { scaleFontSize } from '../styles/theme';

const DAY_PRESETS = ['7', '14', '30'] as const;

export function CalculatorAffordTab({ calc, onBack }: {
  calc: ReturnType<typeof useSpendingCalculator>;
  onBack: () => void;
}) {
  const { palette, isDark, preferences } = usePreferences();
  const fieldBg = isDark ? '#1A1328' : '#F4F0FA';
  const currency = calc.selectedWallet?.currencyCode ?? DEFAULT_CURRENCY_CODE;
  const size = (v: number) => scaleFontSize(v, preferences.largeText);

  const verdict = calc.preview
    ? calc.preview.walletAfterMinor < 0
      ? { bg: 'rgba(244, 63, 94, 0.24)', color: '#FDA4AF', label: `Short by ${formatMinorToMoney(Math.abs(calc.preview.walletAfterMinor), calc.preview.currencyCode)}` }
      : calc.preview.willOverspendEnvelope
        ? { bg: 'rgba(245, 158, 11, 0.24)', color: '#FDE68A', label: `Over envelope by ${formatMinorToMoney(calc.preview.envelopeShortfallMinor, calc.preview.currencyCode)}` }
        : { bg: 'rgba(34, 197, 94, 0.24)', color: '#86EFAC', label: 'Can afford' }
    : null;

  const envBg = calc.preview?.willOverspendEnvelope
    ? isDark ? '#3B2D12' : '#FEF3C7'
    : isDark ? '#1A1328' : '#F4F0FA';
  const envFg = calc.preview?.willOverspendEnvelope
    ? isDark ? '#FBBF24' : '#B45309'
    : palette.text;

  return (
    <View style={styles.wrap}>
      {calc.loading ? (
        <ActivityIndicator accessibilityLabel="Loading calculator" color={palette.primary} />
      ) : null}

      {calc.error ? (
        <View style={[styles.banner, { backgroundColor: isDark ? '#351420' : '#FEECEC' }]}>
          <Text style={{ color: isDark ? '#FB7185' : '#BE123C', fontWeight: '600', fontSize: size(13) }}>
            {calc.error}
          </Text>
        </View>
      ) : null}

      {!calc.loading && calc.wallets.length === 0 ? (
        <View style={[styles.empty, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={[styles.emptyIcon, { backgroundColor: isDark ? '#2A1D42' : '#F2EAFF' }]}>
            <Calculator size={24} color={palette.primary} strokeWidth={2} />
          </View>
          <Text style={[styles.emptyTitle, { color: palette.text, fontSize: size(16) }]}>
            No wallet to simulate yet
          </Text>
          <Text style={[styles.emptyBody, { color: palette.muted, fontSize: size(13) }]}>
            Add a wallet in Budget first to check affordability and safe daily allowance.
          </Text>
          <Pressable
            onPress={onBack}
            style={[styles.primaryBtn, { backgroundColor: palette.primary, paddingHorizontal: 20 }]}
          >
            <Text style={[styles.primaryBtnText, { fontSize: size(14) }]}>Back to Finance</Text>
          </Pressable>
        </View>
      ) : null}

      {calc.preview && verdict ? (
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <Text style={[styles.heroLabel, { fontSize: size(11) }]}>
              SAFE DAILY · {calc.preview.remainingDays}{' '}
              {calc.preview.remainingDays === 1 ? 'DAY' : 'DAYS'}
            </Text>
            <View style={[styles.verdictPill, { backgroundColor: verdict.bg }]}>
              <Text style={[styles.verdictText, { color: verdict.color, fontSize: size(11) }]}>
                {verdict.label}
              </Text>
            </View>
          </View>

          <Text style={[styles.heroAmount, { fontSize: size(34) }]}>
            {formatMinorToMoney(calc.preview.dailyAllowanceMinor, calc.preview.currencyCode)}
            <Text style={styles.perDay}>/day</Text>
          </Text>

          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Text style={styles.statLabel}>WALLET NOW</Text>
              <Text style={[styles.statVal, { fontSize: size(15) }]} numberOfLines={1}>
                {formatMinorToMoney(calc.preview.walletBeforeMinor, calc.preview.currencyCode)}
              </Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.statLabel}>AFTER PURCHASE</Text>
              <Text
                style={[
                  styles.statVal,
                  { fontSize: size(15) },
                  calc.preview.walletAfterMinor < 0 && { color: '#FB7185' },
                ]}
                numberOfLines={1}
              >
                {formatMinorToMoney(calc.preview.walletAfterMinor, calc.preview.currencyCode)}
              </Text>
            </View>
          </View>
        </View>
      ) : null}

      {calc.preview && calc.preview.envelopeBeforeMinor !== null && calc.preview.envelopeAfterMinor !== null ? (
        <View style={[styles.notice, { backgroundColor: envBg }]}>
          <Text style={[styles.noticeTitle, { color: envFg, fontSize: size(13) }]}>
            {calc.preview.willOverspendEnvelope ? 'Envelope overspend preview' : 'Envelope impact'}
          </Text>
          <Text style={[styles.noticeBody, { color: palette.muted, fontSize: size(12) }]}>
            {formatMinorToMoney(calc.preview.envelopeBeforeMinor, calc.preview.currencyCode)} →{' '}
            {formatMinorToMoney(calc.preview.envelopeAfterMinor, calc.preview.currencyCode)}
          </Text>
        </View>
      ) : null}

      {calc.wallets.length > 0 ? (
        <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[styles.cardTitle, { color: palette.text, fontSize: size(15) }]}>
            Simulate purchase
          </Text>

          <View style={styles.row}>
            <View style={[styles.field, styles.flex]}>
              <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>
                PLANNED ({currency})
              </Text>
              <TextInput
                value={calc.amount}
                onChangeText={calc.setAmount}
                placeholder="0.00"
                placeholderTextColor={palette.muted}
                keyboardType="decimal-pad"
                style={[styles.input, { backgroundColor: fieldBg, color: palette.text, fontSize: size(15) }]}
              />
            </View>
            <View style={[styles.field, styles.daysCol]}>
              <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>
                DAYS
              </Text>
              <TextInput
                value={calc.daysText}
                onChangeText={calc.setDaysText}
                keyboardType="number-pad"
                maxLength={3}
                style={[styles.input, { backgroundColor: fieldBg, color: palette.text, fontSize: size(15) }]}
              />
            </View>
          </View>

          <View style={styles.chips}>
            {DAY_PRESETS.map((d) => {
              const active = calc.daysText === d;
              return (
                <Pressable
                  key={d}
                  onPress={() => calc.setDaysText(d)}
                  style={[styles.chip, { backgroundColor: active ? '#2B0D4F' : fieldBg }]}
                >
                  <Text style={[styles.chipText, { color: active ? '#FFFFFF' : palette.text, fontSize: size(12) }]}>
                    {d} days
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>
              WALLET
            </Text>
            <View style={styles.chips}>
              {calc.wallets.map((w) => {
                const active = calc.walletId === w.id;
                return (
                  <Pressable
                    key={w.id}
                    onPress={() => calc.setWalletId(w.id)}
                    style={[styles.chip, { backgroundColor: active ? '#2B0D4F' : fieldBg }]}
                  >
                    <Text style={[styles.chipText, { color: active ? '#FFFFFF' : palette.text, fontSize: size(12) }]}>
                      {w.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {calc.envelopes.length > 0 ? (
            <View style={styles.field}>
              <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>
                ENVELOPE (OPTIONAL)
              </Text>
              <View style={styles.chips}>
                {[{ id: '', name: 'None' }, ...calc.envelopes].map((e) => {
                  const active = calc.envelopeId === e.id;
                  return (
                    <Pressable
                      key={e.id || 'none'}
                      onPress={() => calc.setEnvelopeId(e.id)}
                      style={[styles.chip, { backgroundColor: active ? '#2B0D4F' : fieldBg }]}
                    >
                      <Text style={[styles.chipText, { color: active ? '#FFFFFF' : palette.text, fontSize: size(12) }]}>
                        {e.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {calc.previewError ? (
            <View style={[styles.banner, { backgroundColor: isDark ? '#351420' : '#FEECEC' }]}>
              <Text style={{ color: isDark ? '#FB7185' : '#BE123C', fontWeight: '600', fontSize: size(13) }}>
                {calc.previewError}
              </Text>
            </View>
          ) : null}

          {calc.selectedWallet ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/finance/expenses')}
              style={({ pressed }) => [styles.primaryBtn, { backgroundColor: palette.primary }, pressed && styles.pressed]}
            >
              <Text style={[styles.primaryBtnText, { fontSize: size(14) }]}>Log as expense</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  banner: { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 },
  empty: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 24, alignItems: 'center', gap: 10 },
  emptyIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontWeight: '800' },
  emptyBody: { textAlign: 'center', lineHeight: 19 },
  hero: { backgroundColor: '#2B0D4F', borderRadius: 22, padding: 18, gap: 12 },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  heroLabel: { color: 'rgba(255,255,255,0.68)', fontWeight: '700', letterSpacing: 0.7 },
  verdictPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  verdictText: { fontWeight: '800' },
  heroAmount: { color: '#FFFFFF', fontWeight: '800', letterSpacing: -0.8, fontVariant: ['tabular-nums'] },
  perDay: { fontSize: 16, fontWeight: '600', color: 'rgba(255,255,255,0.72)' },
  heroStats: { flexDirection: 'row', alignItems: 'center', paddingTop: 4 },
  heroStat: { flex: 1, gap: 2 },
  heroStatDivider: { width: 1, height: 28, backgroundColor: 'rgba(255,255,255,0.16)', marginHorizontal: 12 },
  statLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 10, fontWeight: '700', letterSpacing: 0.6 },
  statVal: { color: '#FFFFFF', fontWeight: '700', fontVariant: ['tabular-nums'] },
  notice: { borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  noticeTitle: { fontWeight: '700' },
  noticeBody: { fontWeight: '600', fontVariant: ['tabular-nums'] },
  card: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 14 },
  cardTitle: { fontWeight: '800' },
  row: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
  daysCol: { width: 92 },
  field: { gap: 6 },
  label: { fontWeight: '700', letterSpacing: 0.7 },
  input: { borderRadius: 12, paddingHorizontal: 12, minHeight: 46, fontWeight: '700', fontVariant: ['tabular-nums'] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  chipText: { fontWeight: '700' },
  primaryBtn: { minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '800' },
  pressed: { opacity: 0.75 },
});
