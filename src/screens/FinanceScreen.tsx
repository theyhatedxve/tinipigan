import { useCallback, useState } from 'react';
import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '../components/AppIcon';
import { SkeletonFinance } from '../components/LoadingSkeleton';
import { ScreenTransition } from '../components/ScreenTransition';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { useFinance, type FinancePage } from '../logic/finance/useFinance';
import { getFinanceStyles } from '../styles/finance.styles';
import { Action } from '../components/finance/FinanceControls';
import {
  WalletForm,
  CategoryForm,
  WalletEditForm,
  CategoryEditForm,
} from '../components/finance/FinanceCatalogForms';
import { TransactionForm } from '../components/finance/TransactionForm';
import { BudgetQuickActions } from '../components/finance/BudgetQuickActions';
import { BudgetOverview } from '../components/finance/BudgetOverview';
import { MuniReactionBanner } from '../components/finance/MuniReactionBanner';

const TITLE: Record<FinancePage, string> = {
  overview: 'Budget',
  wallet: 'New wallet',
  category: 'New category',
  transaction: 'Add expense',
  walletEdit: 'Edit wallet',
  categoryEdit: 'Edit category',
};

type ScreenProps = { page: FinancePage; id?: string };

export function FinanceScreen({ page, id }: ScreenProps) {
  const { status } = useAuth();
  return status === 'unlocked' ? (
    <UnlockedFinanceScreen page={page} id={id} />
  ) : null;
}

function UnlockedFinanceScreen({ page, id }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const overview = page === 'overview';
  const { palette, isDark, preferences } = usePreferences();
  const styles = getFinanceStyles(palette, preferences.largeText, isDark);
  const finance = useFinance(page);
  const [refreshTick, setRefreshTick] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      setRefreshTick((t) => t + 1);
      await finance.refresh();
    } finally {
      setRefreshing(false);
    }
  }, [finance]);
  const showBudget = overview && (!finance.loading || finance.wallets.length > 0);
  const headerOverScene = showBudget && !finance.loading && !finance.loadError;

  const wallet =
    page === 'walletEdit'
      ? finance.wallets.find((item) => item.id === id)
      : undefined;
  const category =
    page === 'categoryEdit'
      ? finance.categories.find((item) => item.id === id)
      : undefined;

  const headerTitle =
    page === 'transaction' && finance.pendingOverspend
      ? 'Review expense'
      : TITLE[page];

  const glassBtn = headerOverScene
    ? { backgroundColor: 'rgba(255, 255, 255, 0.1)', borderColor: 'rgba(255, 255, 255, 0.16)' }
    : undefined;

  const header = (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        disabled={finance.busy}
        onPress={
          page === 'transaction' && finance.pendingOverspend
            ? finance.clearOverspend
            : finance.goBack
        }
        style={({ pressed }) => [styles.backIconButton, glassBtn, pressed && styles.pressed]}
      >
        <AppIcon name="arrow-left" color={headerOverScene ? '#FFFFFF' : palette.primary} size={20} />
      </Pressable>
      <Text accessibilityRole="header" style={[styles.title, headerOverScene && { color: '#FFFFFF' }]}>
        {headerTitle}
      </Text>
      {page === 'overview' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open Finance Tools"
          onPress={() => router.push('/finance/tools')}
          style={({ pressed }) => [
            styles.headerToolBtn,
            glassBtn,
            pressed && styles.pressed,
          ]}
        >
          <AppIcon name="layout-grid" color={headerOverScene ? '#FFFFFF' : palette.primary} size={16} />
          <Text style={[styles.headerToolBtnText, headerOverScene && { color: '#FFFFFF' }]}>Tools</Text>
        </Pressable>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        !overview && { paddingTop: Math.max(insets.top, 12) + 4 },
      ]}
    >
      {overview && focused && <StatusBar style={isDark ? 'light' : 'dark'} />}
      {!headerOverScene && header}

      <ScrollView
        contentContainerStyle={[styles.content, overview && { paddingTop: 0 }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void handleRefresh()}
            tintColor={palette.primary}
            colors={[palette.primary]}
          />
        }
      >
        {finance.loading && !showBudget ? (
          <SkeletonFinance />
        ) : null}

        {finance.loadError ? (
          <View>
            <Text accessibilityRole="alert" style={styles.error}>
              {finance.loadError}
            </Text>
            <Action styles={styles} label="Retry" onPress={finance.retry} />
          </View>
        ) : null}

        {finance.error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {finance.error}
          </Text>
        ) : null}

        {finance.busy ? (
          <Text accessibilityLiveRegion="polite" style={styles.muted}>
            Saving…
          </Text>
        ) : null}

        {showBudget ? (
          <ScreenTransition style={{ gap: 18 }}>
            <BudgetOverview
              styles={styles}
              finance={finance}
              paletteMuted={palette.muted}
              isDark={isDark}
              refreshTick={refreshTick}
              sceneHeader={headerOverScene ? header : undefined}
            />
          </ScreenTransition>
        ) : null}
        {page === 'wallet' ? (
          <WalletForm styles={styles} finance={finance} />
        ) : null}
        {page === 'category' ? (
          <CategoryForm styles={styles} finance={finance} />
        ) : null}
        {page === 'transaction' ? (
          <TransactionForm styles={styles} finance={finance} />
        ) : null}
        {wallet ? (
          <WalletEditForm
            key={wallet.id}
            styles={styles}
            finance={finance}
            wallet={wallet}
          />
        ) : null}
        {category ? (
          <CategoryEditForm
            key={category.id}
            styles={styles}
            finance={finance}
            category={category}
          />
        ) : null}
        {((page === 'walletEdit' && !wallet) ||
          (page === 'categoryEdit' && !category)) &&
        !finance.loading &&
        !finance.loadError ? (
          <Text accessibilityRole="alert" style={styles.error}>
            This item could not be found.
          </Text>
        ) : null}
      </ScrollView>

      {page === 'overview' ? (
        <BudgetQuickActions
          styles={styles}
          finance={finance}
          isDark={isDark}
          onSaved={() => {
            setRefreshTick((t) => t + 1);
            finance.retry();
          }}
        />
      ) : null}

      <MuniReactionBanner />
    </SafeAreaView>
  );
}
