import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { router, useIsFocused } from 'expo-router';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../AppIcon';
import { FinanceSavingsGoalsSection } from '../FinanceSavingsGoalsSection';
import { loadLiteralEnvelopes, type EnvelopeOverviewSnapshot } from '../../logic/finance/cashflowRepository';
import { listSavingsGoals, type SavingsGoalView } from '../../logic/finance/goalsRepository';
import { DEFAULT_CURRENCY_CODE, formatMinorToMoney } from '../../logic/finance/moneyMath';
import { buildMuniFinanceMessages } from '../../logic/finance/muniFinanceMessages';
import {
  getRecentFinanceReaction,
  subscribeFinanceReaction,
  type FinanceReactionEvent,
} from '../../logic/finance/muniFinanceReaction';
import { type Styles, type Finance } from './FinanceControls';
import { FinanceGreeting } from './FinanceGreeting';
import { BudgetWallets } from './BudgetWallets';
import { BudgetEnvelopeSection } from './BudgetEnvelopeSection';

export function BudgetOverview({
  styles,
  finance,
  paletteMuted,
  isDark,
  refreshTick,
  sceneHeader,
}: {
  styles: Styles;
  finance: Finance;
  paletteMuted: string;
  isDark: boolean;
  refreshTick: number;
  sceneHeader?: ReactNode;
}) {
  const isFocused = useIsFocused();
  const [envelopeSnapshot, setEnvelopeSnapshot] =
    useState<EnvelopeOverviewSnapshot | null>(null);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoalView[]>([]);
  const [hideBalance, setHideBalance] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);
  const [recentReaction, setRecentReaction] = useState<FinanceReactionEvent | null>(() =>
    getRecentFinanceReaction()
  );
  const primaryCurrency = finance.summary?.currencies[0];
  const currencyCode = primaryCurrency?.currencyCode ?? DEFAULT_CURRENCY_CODE;

  const refreshEnvelopes = useCallback(async () => {
    const [envRes, goalsRes] = await Promise.all([
      loadLiteralEnvelopes(currencyCode),
      listSavingsGoals(),
    ]);
    if (envRes.ok) setEnvelopeSnapshot(envRes.data);
    if (goalsRes.ok) setSavingsGoals(goalsRes.data);
  }, [currencyCode]);

  useEffect(() => {
    if (!isFocused) return;
    const t = setTimeout(() => {
      void refreshEnvelopes();
      setRecentReaction(getRecentFinanceReaction());
    }, 0);
    return () => clearTimeout(t);
  }, [isFocused, refreshEnvelopes, refreshTick]);

  useEffect(() => {
    return subscribeFinanceReaction((event) => setRecentReaction(event));
  }, []);

  useEffect(() => {
    if (!recentReaction) return;
    const remaining = Math.max(0, 20_000 - (Date.now() - recentReaction.createdAt));
    const timer = setTimeout(() => {
      setRecentReaction(null);
      setMessageIndex(0);
    }, remaining);
    return () => clearTimeout(timer);
  }, [recentReaction]);

  useEffect(() => {
    if (!isFocused) return;
    let timer: ReturnType<typeof setInterval> | undefined;

    function updateTimer(state: typeof AppState.currentState) {
      clearInterval(timer);
      if (state === 'active' || state == null) {
        timer = setInterval(() => setMessageIndex(index => index + 1), 20_000);
      }
    }

    updateTimer(AppState.currentState);
    const subscription = AppState.addEventListener('change', updateTimer);
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [isFocused]);

  const literalEnvelopes = envelopeSnapshot?.envelopes ?? [];
  const envelopesTotalMinor = envelopeSnapshot?.totalBalanceMinor ?? 0;
  const activeWallets = finance.wallets.filter(
    (w) => !w.isArchived && w.currencyCode === currencyCode
  );
  const walletsTotalMinor = activeWallets.reduce(
    (sum, w) => sum + w.balanceMinor,
    0
  );
  const savingsTotalMinor = savingsGoals
    .filter((g) => g.currencyCode === currencyCode)
    .reduce((sum, g) => sum + g.savedMinor, 0);
  // Wallet opening balances + income - expenses automatically reflected in Available Balance
  const availableBalanceMinor =
    activeWallets.length > 0 ? walletsTotalMinor : envelopesTotalMinor;

  const incomeColor = isDark ? '#4ADE80' : '#15803D';
  const expenseColor = isDark ? '#FB7185' : '#BE123C';
  const summary = finance.loadError ? null : finance.summary;
  const messages = buildMuniFinanceMessages({
    currency: summary?.currencies[0] ?? null,
    currencyCode,
    availableBalanceMinor,
    hasAccountsOrEnvelopes: activeWallets.length > 0 || literalEnvelopes.length > 0,
    envelopes: envelopeSnapshot?.currencyCode === currencyCode ? literalEnvelopes : [],
    goals: savingsGoals.filter(goal => goal.currencyCode === currencyCode),
    pendingBills: summary?.pendingBillsCount ?? 0,
    hideAmounts: hideBalance,
  });

  const activeQuote = recentReaction
    ? {
        pose: recentReaction.pose,
        text: hideBalance ? recentReaction.hiddenText : recentReaction.text,
      }
    : messages[messageIndex % messages.length];

  function displayMoney(minor: number, code: string): string {
    if (hideBalance) return '₱ ******';
    return formatMinorToMoney(minor, code);
  }

  return (
    <>
      <FinanceGreeting
        sceneHeader={sceneHeader}
        overlayFooter
        footerContentStyle={overviewStyles.balancePanel}
        mascotImage={activeQuote.pose}
        message={activeQuote.text}
      >
        <View style={styles.heroTopRow}>
          <Text style={[styles.heroEyebrow, { flexShrink: 1 }]}>
            Available Balance
          </Text>
          <View style={styles.heroCurrencyPill}>
            <Text style={styles.heroCurrencyText}>{currencyCode}</Text>
          </View>
        </View>

        <View style={styles.heroAmountRow}>
          <Text style={styles.heroAmount} adjustsFontSizeToFit numberOfLines={1}>
            {displayMoney(availableBalanceMinor, currencyCode)}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              hideBalance ? 'Show available balance' : 'Hide available balance'
            }
            hitSlop={5}
            onPress={() => setHideBalance((prev) => !prev)}
            style={({ pressed }) => [styles.eyeBtn, pressed && styles.pressed]}
          >
            <AppIcon
              name={hideBalance ? 'eye-off' : 'eye'}
              size={18}
              color="#FFFFFF"
            />
          </Pressable>
        </View>

        <View style={styles.heroStatsStrip}>
          <View style={styles.heroStatCol}>
            <Text style={styles.heroStatLabel}>Envelopes</Text>
            <Text style={styles.heroStatValue} adjustsFontSizeToFit numberOfLines={1}>
              {displayMoney(envelopesTotalMinor, currencyCode)}
            </Text>
          </View>
          <View style={styles.heroStatCol}>
            <Text style={styles.heroStatLabel}>
              Wallets ({activeWallets.length})
            </Text>
            <Text style={styles.heroStatValue} adjustsFontSizeToFit numberOfLines={1}>
              {displayMoney(walletsTotalMinor, currencyCode)}
            </Text>
          </View>
          <View style={styles.heroStatCol}>
            <Text style={styles.heroStatLabel}>Savings</Text>
            <Text style={styles.heroStatValue} adjustsFontSizeToFit numberOfLines={1}>
              {displayMoney(savingsTotalMinor, currencyCode)}
            </Text>
          </View>
        </View>
      </FinanceGreeting>

      <View style={styles.trackerRow}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/finance/income')}
          style={({ pressed }) => [
            styles.trackerCard,
            overviewStyles.trackerCard,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.trackerCardTop}>
            <View style={[styles.trackerIconWrap, styles.trackerIncomeBg, overviewStyles.trackerIcon]}>
              <AppIcon name="trending-up" size={18} color={incomeColor} />
            </View>
            <AppIcon name="chevron-right" size={16} color={paletteMuted} />
          </View>
          <View>
            <Text style={styles.trackerTitle}>Income</Text>
            <Text style={styles.trackerSub}>Log and split earnings</Text>
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/finance/expenses')}
          style={({ pressed }) => [
            styles.trackerCard,
            overviewStyles.trackerCard,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.trackerCardTop}>
            <View style={[styles.trackerIconWrap, styles.trackerExpenseBg, overviewStyles.trackerIcon]}>
              <AppIcon name="trending-down" size={18} color={expenseColor} />
            </View>
            <AppIcon name="chevron-right" size={16} color={paletteMuted} />
          </View>
          <View>
            <Text style={styles.trackerTitle}>Expenses</Text>
            <Text style={styles.trackerSub}>Log and review spending</Text>
          </View>
        </Pressable>
      </View>

      {finance.summary && finance.summary.pendingBillsCount > 0 ? (
        <View style={styles.overspendBanner}>
          <Text style={styles.overspendBannerTitle}>
            {finance.summary.pendingBillsCount === 1
              ? '1 recurring bill pending'
              : `${finance.summary.pendingBillsCount} recurring bills pending`}
          </Text>
          <Text style={styles.overspendBannerBody}>
            Review and approve pending bills in Tools → Recurring.
          </Text>
        </View>
      ) : null}

      <BudgetWallets
        styles={styles}
        finance={finance}
        currencyCode={currencyCode}
        displayMoney={displayMoney}
      />
      <BudgetEnvelopeSection
        styles={styles}
        paletteMuted={paletteMuted}
        currencyCode={currencyCode}
        displayMoney={displayMoney}
        literalEnvelopes={literalEnvelopes}
        refreshEnvelopes={refreshEnvelopes}
      />
      <FinanceSavingsGoalsSection
        goals={savingsGoals}
        displayMoney={displayMoney}
      />
    </>
  );
}

const overviewStyles = StyleSheet.create({
  balancePanel: {
    borderRadius: 16,
    padding: 14,
    gap: 9,
    backgroundColor: 'rgba(22,14,39,0.76)',
  },
  trackerCard: { minWidth: 0, padding: 12, gap: 8, borderRadius: 20 },
  trackerIcon: { width: 32, height: 32, borderRadius: 11 },
});
