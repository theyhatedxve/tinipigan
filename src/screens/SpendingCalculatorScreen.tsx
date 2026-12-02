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
import { formatMinorToMoney } from '../logic/finance/moneyMath';
import { useSpendingCalculator } from '../logic/finance/useSpendingCalculator';
import { getFinanceToolsStyles } from '../styles/financeTools.styles';

export function SpendingCalculatorScreen() {
  const { status } = useAuth();
  return status === 'unlocked' ? <UnlockedSpendingCalculatorScreen /> : null;
}

function UnlockedSpendingCalculatorScreen() {
  const calc = useSpendingCalculator();
  const { palette, isDark, preferences } = usePreferences();
  const styles = getFinanceToolsStyles(palette, isDark, preferences.largeText);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/finance/tools');
  }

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
            Spending Calculator
          </Text>
          <Text style={styles.subtitle}>
            Simulate purchases & safe daily allowance
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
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
                Add a wallet in Finance Tools (or log an Income first) to
                preview purchase impact and safe daily allowance.
              </Text>
              <Pressable
                onPress={goBack}
                style={({ pressed }) => [
                  styles.emptyCta,
                  pressed && styles.pressed,
                ]}
              >
                <AppIcon name="plus" size={16} color="#FFFFFF" />
                <Text style={styles.emptyCtaText}>Back to Finance Tools</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {calc.preview ? (
          <View style={styles.heroCard}>
            <Text style={styles.heroEyebrow}>
              Safe daily allowance · {calc.preview.remainingDays}{' '}
              {calc.preview.remainingDays === 1 ? 'day' : 'days'} left
            </Text>
            <Text style={styles.heroAmount}>
              {formatMinorToMoney(
                calc.preview.dailyAllowanceMinor,
                calc.preview.currencyCode
              )}
              /day
            </Text>
            <Text style={styles.heroSub}>
              Wallet after:{' '}
              {formatMinorToMoney(
                calc.preview.walletAfterMinor,
                calc.preview.currencyCode
              )}{' '}
              (now{' '}
              {formatMinorToMoney(
                calc.preview.walletBeforeMinor,
                calc.preview.currencyCode
              )}
              )
            </Text>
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
              {calc.preview.willOverspendEnvelope
                ? ` (shortfall ${formatMinorToMoney(
                    calc.preview.envelopeShortfallMinor,
                    calc.preview.currencyCode
                  )})`
                : ''}
            </Text>
          </View>
        ) : null}

        {calc.wallets.length > 0 ? (
          <View style={styles.card}>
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
                  Planned purchase ({calc.selectedWallet?.currencyCode ?? 'PHP'})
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
              <View style={[styles.fieldGroup, { width: 100 }]}>
                <Text style={styles.fieldLabel}>Days left</Text>
                <TextInput
                  value={calc.daysText}
                  onChangeText={calc.setDaysText}
                  keyboardType="number-pad"
                  maxLength={3}
                  style={styles.input}
                />
              </View>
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
      </ScrollView>
    </SafeAreaView>
  );
}
