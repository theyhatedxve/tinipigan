import { useState } from 'react';
import { router } from 'expo-router';
import {
  ActivityIndicator,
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
import {
  DEFAULT_CURRENCY_CODE,
  formatMinorToMoney,
  parseMoneyInputToMinor,
} from '../logic/finance/moneyMath';
import { useSpendingCalculator } from '../logic/finance/useSpendingCalculator';
import { getFinanceToolsStyles } from '../styles/financeTools.styles';

type CalcTab = 'afford' | 'split';

const SPLIT_PRESETS = [
  { id: '50-30-20', label: '50 / 30 / 20', needs: 50, wants: 30, savings: 20 },
  { id: '60-20-20', label: '60 / 20 / 20', needs: 60, wants: 20, savings: 20 },
  { id: '70-20-10', label: '70 / 20 / 10', needs: 70, wants: 20, savings: 10 },
  { id: '40-30-30', label: '40 / 30 / 30', needs: 40, wants: 30, savings: 30 },
] as const;

const DAY_PRESETS = ['7', '14', '30'] as const;

export function SpendingCalculatorScreen() {
  const { status } = useAuth();
  return status === 'unlocked' ? <UnlockedSpendingCalculatorScreen /> : null;
}

function UnlockedSpendingCalculatorScreen() {
  const calc = useSpendingCalculator();
  const { palette, isDark, preferences } = usePreferences();
  const styles = getFinanceToolsStyles(palette, isDark, preferences.largeText);

  const [tab, setTab] = useState<CalcTab>('afford');
  const [splitInput, setSplitInput] = useState('3000');
  const [presetId, setPresetId] =
    useState<(typeof SPLIT_PRESETS)[number]['id']>('50-30-20');

  const activePreset =
    SPLIT_PRESETS.find((p) => p.id === presetId) ?? SPLIT_PRESETS[0];
  const currency =
    calc.selectedWallet?.currencyCode ?? DEFAULT_CURRENCY_CODE;
  const parsedSplit = parseMoneyInputToMinor(splitInput, true, currency);
  const splitMinor = parsedSplit.ok ? parsedSplit.data : 0;
  const needsMinor = Math.round((splitMinor * activePreset.needs) / 100);
  const wantsMinor = Math.round((splitMinor * activePreset.wants) / 100);
  const savingsMinor = Math.max(0, splitMinor - needsMinor - wantsMinor);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/finance/tools');
  }

  const verdict = calc.preview
    ? calc.preview.walletAfterMinor < 0
      ? {
          bg: 'rgba(244, 63, 94, 0.24)',
          color: '#FDA4AF',
          label: `Short by ${formatMinorToMoney(
            Math.abs(calc.preview.walletAfterMinor),
            calc.preview.currencyCode
          )}`,
        }
      : calc.preview.willOverspendEnvelope
        ? {
            bg: 'rgba(245, 158, 11, 0.24)',
            color: '#FDE68A',
            label: `Over envelope by ${formatMinorToMoney(
              calc.preview.envelopeShortfallMinor,
              calc.preview.currencyCode
            )}`,
          }
        : {
            bg: 'rgba(34, 197, 94, 0.24)',
            color: '#86EFAC',
            label: 'Can afford',
          }
    : null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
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
            Calculator
          </Text>
          <Text style={styles.subtitle}>
            Affordability check &amp; budget split
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Mode Switcher */}
        <View style={styles.segmentBar}>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === 'afford' }}
            onPress={() => setTab('afford')}
            style={[styles.segmentTab, tab === 'afford' && styles.segmentTabActive]}
          >
            <Text
              style={[
                styles.segmentLabel,
                tab === 'afford' && styles.segmentLabelActive,
              ]}
            >
              Can I afford?
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === 'split' }}
            onPress={() => setTab('split')}
            style={[styles.segmentTab, tab === 'split' && styles.segmentTabActive]}
          >
            <Text
              style={[
                styles.segmentLabel,
                tab === 'split' && styles.segmentLabelActive,
              ]}
            >
              Budget split
            </Text>
          </Pressable>
        </View>

        {tab === 'afford' ? (
          <>
            {calc.loading ? (
              <ActivityIndicator
                accessibilityLabel="Loading calculator"
                color={palette.primary}
              />
            ) : null}

            {calc.error ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{calc.error}</Text>
              </View>
            ) : null}

            {!calc.loading && calc.wallets.length === 0 ? (
              <View style={styles.panelCard}>
                <View style={styles.emptyState}>
                  <View style={styles.emptyIconCircle}>
                    <AppIcon name="wand" size={24} color={palette.primary} />
                  </View>
                  <Text style={styles.emptyTitle}>No wallet to simulate yet</Text>
                  <Text style={styles.emptyBody}>
                    Add a wallet in Budget first to check affordability and safe
                    daily allowance.
                  </Text>
                  <Pressable
                    onPress={goBack}
                    style={({ pressed }) => [
                      styles.emptyCta,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.emptyCtaText}>Back to Finance Tools</Text>
                  </Pressable>
                </View>
              </View>
            ) : null}

            {calc.preview && verdict ? (
              <View style={styles.heroCard}>
                <View style={styles.heroWaveOuter} />
                <View style={styles.heroWaveInner} />

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <Text style={styles.heroEyebrow}>
                    Safe daily · {calc.preview.remainingDays}{' '}
                    {calc.preview.remainingDays === 1 ? 'day' : 'days'}
                  </Text>
                  <View
                    style={{
                      backgroundColor: verdict.bg,
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      borderRadius: 999,
                    }}
                  >
                    <Text
                      style={{
                        color: verdict.color,
                        fontSize: 11,
                        fontWeight: '800',
                      }}
                    >
                      {verdict.label}
                    </Text>
                  </View>
                </View>

                <Text style={styles.heroAmount}>
                  {formatMinorToMoney(
                    calc.preview.dailyAllowanceMinor,
                    calc.preview.currencyCode
                  )}
                  /day
                </Text>

                <View style={styles.heroStatsRow}>
                  <View style={styles.heroStatTile}>
                    <Text style={styles.heroStatLabel}>Wallet now</Text>
                    <Text style={styles.heroStatValue} numberOfLines={1}>
                      {formatMinorToMoney(
                        calc.preview.walletBeforeMinor,
                        calc.preview.currencyCode
                      )}
                    </Text>
                  </View>
                  <View style={styles.heroStatTile}>
                    <Text style={styles.heroStatLabel}>After purchase</Text>
                    <Text
                      style={[
                        styles.heroStatValue,
                        calc.preview.walletAfterMinor < 0 && { color: '#FB7185' },
                      ]}
                      numberOfLines={1}
                    >
                      {formatMinorToMoney(
                        calc.preview.walletAfterMinor,
                        calc.preview.currencyCode
                      )}
                    </Text>
                  </View>
                </View>
              </View>
            ) : null}

            {calc.preview &&
            calc.preview.envelopeBeforeMinor !== null &&
            calc.preview.envelopeAfterMinor !== null ? (
              <View
                style={
                  calc.preview.willOverspendEnvelope
                    ? styles.warningBanner
                    : styles.card
                }
              >
                <Text
                  style={
                    calc.preview.willOverspendEnvelope
                      ? styles.warningTitle
                      : styles.bentoTitle
                  }
                >
                  {calc.preview.willOverspendEnvelope
                    ? 'Envelope overspend preview'
                    : 'Envelope impact'}
                </Text>
                <Text
                  style={
                    calc.preview.willOverspendEnvelope
                      ? styles.warningBody
                      : styles.rowMeta
                  }
                >
                  Now{' '}
                  {formatMinorToMoney(
                    calc.preview.envelopeBeforeMinor,
                    calc.preview.currencyCode
                  )}{' '}
                  → After{' '}
                  {formatMinorToMoney(
                    calc.preview.envelopeAfterMinor,
                    calc.preview.currencyCode
                  )}
                </Text>
              </View>
            ) : null}

            {calc.wallets.length > 0 ? (
              <View style={styles.card}>
                <View style={styles.cardHeaderRow}>
                  <View style={styles.cardIconTile}>
                    <AppIcon name="wand" size={16} color={palette.primary} />
                  </View>
                  <Text style={styles.bentoTitle}>Simulate purchase</Text>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Wallet</Text>
                  <View style={styles.chipRow}>
                    {calc.wallets.map((w) => {
                      const active = calc.walletId === w.id;
                      return (
                        <Pressable
                          key={w.id}
                          onPress={() => calc.setWalletId(w.id)}
                          style={[styles.chip, active && styles.chipActive]}
                        >
                          <Text
                            style={[
                              styles.chipText,
                              active && styles.chipTextActive,
                            ]}
                          >
                            {w.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {calc.envelopes.length > 0 ? (
                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>Envelope (optional)</Text>
                    <View style={styles.chipRow}>
                      {[{ id: '', name: 'None' }, ...calc.envelopes].map((e) => {
                        const active = calc.envelopeId === e.id;
                        return (
                          <Pressable
                            key={e.id || 'none'}
                            onPress={() => calc.setEnvelopeId(e.id)}
                            style={[styles.chip, active && styles.chipActive]}
                          >
                            <Text
                              style={[
                                styles.chipText,
                                active && styles.chipTextActive,
                              ]}
                            >
                              {e.name}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ) : null}

                <View style={styles.kpiRow}>
                  <View style={[styles.fieldGroup, { flex: 1 }]}>
                    <Text style={styles.fieldLabel}>
                      Planned purchase ({currency})
                    </Text>
                    <TextInput
                      value={calc.amount}
                      onChangeText={calc.setAmount}
                      placeholder="0.00"
                      placeholderTextColor={palette.muted}
                      keyboardType="decimal-pad"
                      style={styles.input}
                    />
                  </View>
                  <View style={[styles.fieldGroup, { width: 112 }]}>
                    <Text style={styles.fieldLabel}>Days to payday</Text>
                    <TextInput
                      value={calc.daysText}
                      onChangeText={calc.setDaysText}
                      keyboardType="number-pad"
                      maxLength={3}
                      style={styles.input}
                    />
                  </View>
                </View>

                <View style={styles.chipRow}>
                  {DAY_PRESETS.map((d) => {
                    const active = calc.daysText === d;
                    return (
                      <Pressable
                        key={d}
                        onPress={() => calc.setDaysText(d)}
                        style={[styles.chip, active && styles.chipActive]}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            active && styles.chipTextActive,
                          ]}
                        >
                          {d} days
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {calc.previewError ? (
                  <View style={styles.errorBanner}>
                    <Text style={styles.errorText}>{calc.previewError}</Text>
                  </View>
                ) : null}

                {calc.selectedWallet ? (
                  <Pressable
                    onPress={() => router.push('/finance/expenses')}
                    style={({ pressed }) => [
                      styles.btnPrimary,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.btnPrimaryText}>Log as expense</Text>
                  </Pressable>
                ) : null}
              </View>
            ) : null}
          </>
        ) : (
          /* TAB 2: BUDGET SPLIT */
          <>
            <View style={styles.heroCard}>
              <View style={styles.heroWaveOuter} />
              <View style={styles.heroWaveInner} />

              <Text style={styles.heroEyebrow}>
                Budget split · {activePreset.label}
              </Text>
              <Text style={styles.heroAmount}>
                {formatMinorToMoney(splitMinor, currency)}
              </Text>

              {/* 3-segment visual ratio bar */}
              <View
                style={{
                  flexDirection: 'row',
                  height: 8,
                  borderRadius: 4,
                  overflow: 'hidden',
                  gap: 3,
                  marginTop: 4,
                }}
              >
                <View
                  style={{
                    flex: activePreset.needs,
                    backgroundColor: '#C084FC',
                    borderRadius: 4,
                  }}
                />
                <View
                  style={{
                    flex: activePreset.wants,
                    backgroundColor: '#60A5FA',
                    borderRadius: 4,
                  }}
                />
                <View
                  style={{
                    flex: activePreset.savings,
                    backgroundColor: '#4ADE80',
                    borderRadius: 4,
                  }}
                />
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>
                  Income or allowance ({currency})
                </Text>
                <TextInput
                  value={splitInput}
                  onChangeText={setSplitInput}
                  placeholder="3000"
                  placeholderTextColor={palette.muted}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Split rule</Text>
                <View style={styles.chipRow}>
                  {SPLIT_PRESETS.map((p) => {
                    const active = p.id === presetId;
                    return (
                      <Pressable
                        key={p.id}
                        onPress={() => setPresetId(p.id)}
                        style={[styles.chip, active && styles.chipActive]}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            active && styles.chipTextActive,
                          ]}
                        >
                          {p.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>

            {[
              {
                label: 'Needs',
                hint: 'Bills, food, transport & essentials',
                pct: activePreset.needs,
                minor: needsMinor,
                color: palette.primary,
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
            ].map((bucket) => (
              <View
                key={bucket.label}
                style={[
                  styles.card,
                  {
                    borderLeftWidth: 4,
                    borderLeftColor: bucket.color,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  },
                ]}
              >
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.bentoTitle}>
                    {bucket.label} · {bucket.pct}%
                  </Text>
                  <Text style={styles.rowMeta}>{bucket.hint}</Text>
                </View>
                <Text style={[styles.kpiValue, { color: bucket.color }]}>
                  {formatMinorToMoney(bucket.minor, currency)}
                </Text>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
