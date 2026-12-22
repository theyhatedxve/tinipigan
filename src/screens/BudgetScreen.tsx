import { useState } from 'react';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { BudgetEnvelopeList } from '../components/BudgetEnvelopeList';
import {
  BudgetSheets,
  type BudgetSheetMode,
} from '../components/BudgetSheets';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { formatMinorToMoney } from '../logic/finance/moneyMath';
import { useBudget } from '../logic/finance/useBudget';
import { getBudgetStyles } from '../styles/budget.styles';

function formatShortMonth(monthKey: string): string {
  const parts = monthKey.split('-');
  if (parts.length !== 2) return monthKey;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  if (!Number.isFinite(year) || !Number.isFinite(month)) return monthKey;
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

export function BudgetScreen() {
  const { status } = useAuth();
  return status === 'unlocked' ? <UnlockedBudgetScreen /> : null;
}

function UnlockedBudgetScreen() {
  const budget = useBudget();
  const { palette, isDark, preferences } = usePreferences();
  const insets = useSafeAreaInsets();
  const styles = getBudgetStyles(palette, preferences.largeText, isDark);
  const [activeSheet, setActiveSheet] = useState<BudgetSheetMode>(null);

  const snapshot = budget.snapshot;
  const monthKey = snapshot?.selection.month ?? budget.filters.month;
  const currency =
    snapshot?.selection.currencyCode ?? budget.filters.currencyCode;

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/finance');
  }

  const totalBudgetedMinor =
    snapshot?.envelopes.reduce(
      (sum, e) => sum + e.openingMinor + e.allocatedMinor,
      0
    ) ?? 0;
  const totalSpentMinor =
    snapshot?.envelopes.reduce((sum, e) => sum + e.spentMinor, 0) ?? 0;
  const overallOver =
    totalSpentMinor > totalBudgetedMinor && totalBudgetedMinor > 0;
  const overallRatio =
    totalBudgetedMinor > 0
      ? Math.min(1, Math.max(0, totalSpentMinor / totalBudgetedMinor))
      : 0;
  const canAllocate =
    snapshot?.period?.status === 'open' &&
    (snapshot?.envelopes.length ?? 0) > 0;

  return (
    <View
      style={[
        styles.safeArea,
        { paddingTop: Math.max(insets.top, 12) + 12 },
      ]}
    >
      <View style={styles.navRow}>
        <View style={styles.navLeft}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to Finance"
            disabled={budget.busy}
            hitSlop={8}
            onPress={goBack}
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
          >
            <AppIcon
              name="arrow-left"
              color={isDark ? '#FFFFFF' : '#2B0D4F'}
              size={22}
            />
          </Pressable>
          <Text accessibilityRole="header" style={styles.title}>
            Budget
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Change month, currency or rollover"
          onPress={() => setActiveSheet('period')}
          style={({ pressed }) => [
            styles.monthPillBtn,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.monthPillText}>{formatShortMonth(monthKey)}</Text>
          <AppIcon name="chevron-down" color={palette.primary} size={14} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {budget.busy ? (
          <ActivityIndicator
            accessibilityLabel="Updating budget"
            color={palette.primary}
          />
        ) : null}

        {budget.error ? (
          <View style={styles.errorBanner} accessibilityRole="alert">
            <Text style={styles.errorText}>{budget.error}</Text>
          </View>
        ) : null}

        {budget.message ? (
          <View style={styles.successBanner} accessibilityLiveRegion="polite">
            <Text style={styles.successText}>{budget.message}</Text>
          </View>
        ) : null}

        {snapshot ? (
          <>
            <View style={styles.heroBlock}>
              <Text style={styles.heroLabel}>Available to allocate</Text>
              <Text style={styles.heroAmount} numberOfLines={1}>
                {formatMinorToMoney(snapshot.availableMinor, currency)}
              </Text>
              <Text style={styles.heroMeta}>
                of {formatMinorToMoney(snapshot.totalFundsMinor, currency)}{' '}
                balance · {currency}
              </Text>
            </View>

            <View style={styles.actionsRow}>
              <Pressable
                accessibilityRole="button"
                disabled={budget.busy}
                onPress={() => router.push('/finance/transactions/new')}
                style={({ pressed }) => [
                  styles.actionPrimary,
                  pressed && styles.pressed,
                  budget.busy && styles.disabled,
                ]}
              >
                <AppIcon name="plus" color={palette.primaryText} size={18} />
                <Text style={styles.actionPrimaryText}>Add expense</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                disabled={budget.busy || !canAllocate}
                onPress={() => setActiveSheet('allocate')}
                style={({ pressed }) => [
                  styles.actionSecondary,
                  pressed && styles.pressed,
                  (budget.busy || !canAllocate) && styles.disabled,
                ]}
              >
                <Text style={styles.actionSecondaryText}>Allocate</Text>
              </Pressable>
            </View>

            {snapshot.envelopes.length > 0 ? (
              <View style={styles.overviewCard}>
                <View style={styles.overviewTopRow}>
                  <Text style={styles.overviewSpent}>
                    {formatMinorToMoney(totalSpentMinor, currency)} spent
                  </Text>
                  <Text style={styles.overviewTotal}>
                    of {formatMinorToMoney(totalBudgetedMinor, currency)}
                  </Text>
                </View>
                <View style={styles.overviewTrack}>
                  <View
                    style={[
                      overallOver
                        ? styles.overviewFillOver
                        : styles.overviewFill,
                      { width: `${Math.round(overallRatio * 100)}%` },
                    ]}
                  />
                </View>
              </View>
            ) : null}

            <BudgetEnvelopeList
              envelopes={snapshot.envelopes}
              styles={styles}
              primaryColor={palette.primary}
              onNewEnvelope={() => setActiveSheet('new')}
            />
          </>
        ) : null}
      </ScrollView>

      <BudgetSheets
        activeSheet={activeSheet}
        budget={budget}
        styles={styles}
        mutedColor={palette.muted}
        onClose={() => setActiveSheet(null)}
      />
    </View>
  );
}
