import { useCallback, useEffect, useRef, useState } from 'react';
import { router, useIsFocused } from 'expo-router';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { AppIcon } from '../components/AppIcon';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import {
  createLiteralEnvelope,
  ENVELOPE_PALETTE,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  loadLiteralEnvelopes,
  saveExpenseRecord,
  saveIncomeRecord,
  type EnvelopeOverviewSnapshot,
  type LiteralEnvelopeCard,
} from '../logic/finance/cashflowRepository';
import { postTransaction } from '../logic/finance/transactionRepository';
import { createRecordId } from '../logic/utils/id';
import {
  createAccount,
  type AccountBalance,
  type FinanceCategory,
} from '../logic/finance/financeCatalog';
import {
  listSavingsGoals,
  type SavingsGoalView,
} from '../logic/finance/goalsRepository';
import type { AccountType, CategoryKind } from '../logic/finance/financeTypes';
import {
  DEFAULT_CURRENCY_CODE,
  formatMinorToMoney,
  parseMoneyInputToMinor,
} from '../logic/finance/moneyMath';
import {
  categoryParentOptions,
  localDateLabel,
  transactionRequest,
  useFinance,
  type FinanceDraft,
  type FinancePage,
  type TransactionRequest,
} from '../logic/finance/useFinance';
import { getFinanceStyles } from '../styles/finance.styles';

type Styles = ReturnType<typeof getFinanceStyles>;
type Finance = ReturnType<typeof useFinance>;

const WALLET_PRESETS: {
  name: string;
  type: AccountType;
  bg: string;
  accent?: string;
}[] = [
  { name: 'GCash', type: 'ewallet', bg: '#007DFE' },
  { name: 'Maya', type: 'ewallet', bg: '#00B25A' },
  { name: 'MariBank', type: 'bank', bg: '#F95E1B' },
  { name: 'Atome', type: 'ewallet', bg: '#1F242D', accent: '#E2F632' },
  { name: 'Landbank', type: 'bank', bg: '#007A3D' },
  { name: 'BDO', type: 'bank', bg: '#0033A0' },
  { name: 'BPI', type: 'bank', bg: '#B11116' },
  { name: 'GoTyme', type: 'bank', bg: '#00A8B5' },
  { name: 'UnionBank', type: 'bank', bg: '#F37021' },
  { name: 'Metrobank', type: 'bank', bg: '#1E3A8A' },
  { name: 'Cash', type: 'cash', bg: '#15803D' },
];

function walletBrandTheme(
  name: string,
  type: AccountType
): { bg: string; badgeText: string; monogram: string } {
  const n = name.trim().toLowerCase();
  let bg =
    type === 'cash'
      ? '#15803D'
      : type === 'bank'
        ? '#1E40AF'
        : type === 'ewallet'
          ? '#7525D8'
          : '#475569';
  let badgeText = '#FFFFFF';

  if (n.includes('gcash')) bg = '#007DFE';
  else if (n.includes('maya')) bg = '#00B25A';
  else if (n.includes('maribank') || n.includes('seabank')) bg = '#F95E1B';
  else if (n.includes('atome')) {
    bg = '#1F242D';
    badgeText = '#E2F632';
  } else if (n.includes('landbank')) bg = '#007A3D';
  else if (n.includes('bdo')) bg = '#0033A0';
  else if (n.includes('bpi')) bg = '#B11116';
  else if (n.includes('unionbank') || n === 'ub') bg = '#F37021';
  else if (n.includes('metrobank')) bg = '#1E3A8A';
  else if (n.includes('gotyme')) bg = '#00A8B5';
  else if (n.includes('rcbc')) bg = '#0C4A6E';
  else if (n.includes('pnb')) bg = '#1D4ED8';
  else if (n.includes('chinabank')) bg = '#991B1B';
  else if (n.includes('security')) bg = '#0F3D75';
  else if (n.includes('shopee')) bg = '#EE4D2D';
  else if (n.includes('grab')) bg = '#00B14F';
  else if (n.includes('coins')) bg = '#0B5ED7';
  else if (n.includes('paypal')) bg = '#003087';

  const words = name.trim().split(/\s+/).filter(Boolean);
  const monogram =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : (words[0]?.slice(0, 2) ?? 'WL').toUpperCase();

  return { bg, badgeText, monogram };
}

const WALLET_TYPES = [
  { id: 'cash', name: 'Cash' },
  { id: 'bank', name: 'Bank' },
  { id: 'ewallet', name: 'E-wallet' },
  { id: 'other', name: 'Other' },
] satisfies { id: AccountType; name: string }[];

const CATEGORY_TYPES = [
  { id: 'income', name: 'Income' },
  { id: 'expense', name: 'Expense' },
] satisfies { id: CategoryKind; name: string }[];

const TRANSACTION_TYPES = [
  { id: 'expense', name: 'Expense' },
  { id: 'income', name: 'Income' },
  { id: 'transfer', name: 'Transfer' },
] as const;

const TITLE: Record<FinancePage, string> = {
  overview: 'Budget',
  wallet: 'New wallet',
  category: 'New category',
  transaction: 'Add expense',
  walletEdit: 'Edit wallet',
  categoryEdit: 'Edit category',
};

const ACTIVITY_LABEL = {
  income: 'Income',
  expense: 'Expense',
  transfer: 'Transfer',
  adjustment: 'Adjustment',
};

function Action({
  styles,
  label,
  onPress,
  primary,
  disabled,
}: {
  styles: Styles;
  label: string;
  onPress: () => void;
  primary?: boolean;
  disabled?: boolean;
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
      <Text style={primary ? styles.primaryLabel : styles.actionLabel}>
        {label}
      </Text>
    </Pressable>
  );
}

function Choices<T extends string>({
  styles,
  label,
  items,
  selected,
  onChange,
  disabled,
}: {
  styles: Styles;
  label: string;
  items: readonly { id: T; name: string }[];
  selected: T | '';
  onChange: (id: T) => void;
  disabled: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.choices}>
        {items.map(({ id, name }) => {
          const active = selected === id;
          return (
            <Pressable
              key={id}
              accessibilityRole="radio"
              accessibilityState={{ checked: active, disabled }}
              disabled={disabled}
              onPress={() => onChange(id)}
              style={[
                styles.choice,
                active && styles.selected,
                disabled && styles.disabled,
              ]}
            >
              <Text style={active ? styles.selectedLabel : styles.actionLabel}>
                {name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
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

function formatMonthDisplay(monthKey?: string): string {
  if (!monthKey) {
    return new Date().toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }
  const parts = monthKey.split('-');
  if (parts.length !== 2) return monthKey;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  if (!Number.isFinite(year) || !Number.isFinite(month)) return monthKey;
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

function Overview({
  styles,
  finance,
  paletteMuted,
  isDark,
  refreshTick,
}: {
  styles: Styles;
  finance: Finance;
  paletteMuted: string;
  isDark: boolean;
  refreshTick: number;
}) {
  const { palette } = usePreferences();
  const isFocused = useIsFocused();
  const [envelopeSnapshot, setEnvelopeSnapshot] =
    useState<EnvelopeOverviewSnapshot | null>(null);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoalView[]>([]);
  const [newEnvOpen, setNewEnvOpen] = useState(false);
  const [newEnvName, setNewEnvName] = useState('');
  const [newEnvColor, setNewEnvColor] = useState<string>(ENVELOPE_PALETTE[1]);
  const [newEnvError, setNewEnvError] = useState<string | null>(null);
  const [savingEnv, setSavingEnv] = useState(false);

  // New Wallet Pop-Up Modal State
  const [newWalletOpen, setNewWalletOpen] = useState(false);
  const [wName, setWName] = useState('');
  const [wType, setWType] = useState<AccountType>('cash');
  const [wCurrency, setWCurrency] = useState(DEFAULT_CURRENCY_CODE);
  const [wOpening, setWOpening] = useState('');
  const [wError, setWError] = useState<string | null>(null);
  const [wSaving, setWSaving] = useState(false);
  const [hideBalance, setHideBalance] = useState(false);
  const [highlightedEnvelopeId, setHighlightedEnvelopeId] = useState<
    string | null
  >(null);
  const [stackOffset, setStackOffset] = useState(0);
  const [detailEnvelope, setDetailEnvelope] =
    useState<LiteralEnvelopeCard | null>(null);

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
    }, 0);
    return () => clearTimeout(t);
  }, [isFocused, refreshEnvelopes, refreshTick]);

  async function handleCreateEnvelope() {
    if (savingEnv) return;
    setSavingEnv(true);
    setNewEnvError(null);
    const res = await createLiteralEnvelope(
      newEnvName,
      newEnvColor,
      currencyCode
    );
    setSavingEnv(false);
    if (!res.ok) {
      setNewEnvError(res.error);
      return;
    }
    setNewEnvName('');
    setNewEnvOpen(false);
    await refreshEnvelopes();
  }

  function openNewWalletModal() {
    setWName('');
    setWType('cash');
    setWCurrency(currencyCode);
    setWOpening('');
    setWError(null);
    setNewWalletOpen(true);
  }

  async function handleCreateWallet() {
    if (wSaving) return;
    const openingRaw = wOpening.trim();
    let openingMinor = 0;
    if (openingRaw) {
      const parsed = parseMoneyInputToMinor(openingRaw, true, wCurrency);
      if (!parsed.ok) {
        setWError(parsed.error);
        return;
      }
      openingMinor = parsed.data;
    }

    setWSaving(true);
    setWError(null);
    const res = await createAccount({
      name: wName,
      accountType: wType,
      currencyCode: wCurrency,
      openingBalanceMinor: openingMinor,
    });
    setWSaving(false);

    if (!res.ok) {
      setWError(res.error);
      return;
    }
    setNewWalletOpen(false);
    finance.retry();
  }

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

  function displayMoney(minor: number, code: string): string {
    if (hideBalance) {
      const symbol = formatMinorToMoney(0, code).replace(/[\d.,\s]+/g, '');
      return `${symbol || code} ******`;
    }
    return formatMinorToMoney(minor, code);
  }

  return (
    <>
      {/* Elevated Available Balance Hero Card */}
      <View style={styles.heroCard}>
        <View style={styles.heroWaveOuter} />
        <View style={styles.heroWaveInner} />

        <View style={styles.heroTopRow}>
          <Text style={styles.heroEyebrow}>
            {formatMonthDisplay(finance.summary?.monthLabel)} · Available
          </Text>
          <View style={styles.heroCurrencyPill}>
            <Text style={styles.heroCurrencyText}>{currencyCode}</Text>
          </View>
        </View>

        <View style={styles.heroAmountRow}>
          <Text style={styles.heroAmount} numberOfLines={1}>
            {displayMoney(availableBalanceMinor, currencyCode)}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              hideBalance ? 'Show available balance' : 'Hide available balance'
            }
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
            <Text style={styles.heroStatValue} numberOfLines={1}>
              {displayMoney(envelopesTotalMinor, currencyCode)}
            </Text>
          </View>
          <View style={styles.heroStatCol}>
            <Text style={styles.heroStatLabel}>
              Wallets ({activeWallets.length})
            </Text>
            <Text style={styles.heroStatValue} numberOfLines={1}>
              {displayMoney(walletsTotalMinor, currencyCode)}
            </Text>
          </View>
          <View style={styles.heroStatCol}>
            <Text style={styles.heroStatLabel}>Savings</Text>
            <Text style={styles.heroStatValue} numberOfLines={1}>
              {displayMoney(savingsTotalMinor, currencyCode)}
            </Text>
          </View>
        </View>
      </View>

      {/* Income & Expense Quick Trackers */}
      <View style={styles.trackerRow}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/finance/income')}
          style={({ pressed }) => [
            styles.trackerCard,
            styles.trackerIncomeAccent,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.trackerCardTop}>
            <View style={[styles.trackerIconWrap, styles.trackerIncomeBg]}>
              <AppIcon name="trending-up" size={20} color={incomeColor} />
            </View>
            <AppIcon name="chevron-right" size={16} color={paletteMuted} />
          </View>
          <View>
            <Text style={styles.trackerTitle}>Income</Text>
            <Text style={styles.trackerSub}>Log & split earnings</Text>
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/finance/expenses')}
          style={({ pressed }) => [
            styles.trackerCard,
            styles.trackerExpenseAccent,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.trackerCardTop}>
            <View style={[styles.trackerIconWrap, styles.trackerExpenseBg]}>
              <AppIcon name="trending-down" size={20} color={expenseColor} />
            </View>
            <AppIcon name="chevron-right" size={16} color={paletteMuted} />
          </View>
          <View>
            <Text style={styles.trackerTitle}>Expenses</Text>
            <Text style={styles.trackerSub}>Auto-deduct Extra Money</Text>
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

      {/* Literal Envelopes Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionTitleCluster}>
            <View style={styles.sectionIconTile}>
              <AppIcon name="envelope" size={15} color={palette.primary} />
            </View>
            <Text accessibilityRole="header" style={styles.sectionEyebrow}>
              Envelopes
            </Text>
            <View style={styles.sectionCountPill}>
              <Text style={styles.sectionCountText}>
                {literalEnvelopes.length}
              </Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setNewEnvError(null);
              setNewEnvOpen(true);
            }}
            style={({ pressed }) => [
              styles.sectionPillBtn,
              pressed && styles.pressed,
            ]}
          >
            <AppIcon name="plus" size={14} color={palette.primary} />
            <Text style={styles.sectionPillBtnText}>New envelope</Text>
          </Pressable>
        </View>

        <View style={styles.envelopeStack}>
          {(() => {
            const total = literalEnvelopes.length;
            const visibleCount = Math.min(3, total);
            const safeOffset = total > 0 ? stackOffset % total : 0;
            const visibleEnvelopes = Array.from(
              { length: visibleCount },
              (_, i) => literalEnvelopes[(safeOffset + i) % total]
            );

            return visibleEnvelopes.map((env, index) => {
              const isHighlighted = highlightedEnvelopeId === env.id;
              return (
                <Pressable
                  key={env.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isHighlighted }}
                  onPress={() => {
                    if (isHighlighted) {
                      setDetailEnvelope(env);
                    } else {
                      setHighlightedEnvelopeId(env.id);
                    }
                  }}
                  style={({ pressed }) => [
                    styles.envelopeCardStacked,
                    {
                      backgroundColor: env.colorToken,
                      zIndex: isHighlighted ? 50 : index + 1,
                    },
                    index > 0 && !isHighlighted && styles.envelopeCardOverlap,
                    isHighlighted && styles.envelopeCardHighlighted,
                    pressed && styles.pressed,
                  ]}
                >
                  {/* Physical Envelope V-Flap Fold */}
                  <Svg
                    style={styles.envelopeFlapSvg}
                    width="100%"
                    height={62}
                    viewBox="0 0 320 62"
                    preserveAspectRatio="none"
                  >
                    <Path
                      d="M 0 0 L 160 52 L 320 0 Z"
                      fill="rgba(255, 255, 255, 0.13)"
                    />
                    <Path
                      d="M 0 0 L 160 52 L 320 0"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.24)"
                      strokeWidth={1.5}
                    />
                  </Svg>

                  <View style={styles.envelopeHeaderRow}>
                    <View style={styles.envelopeTitleLeft}>
                      <View style={styles.literalIconBadge}>
                        <AppIcon name="envelope" size={18} color="#FFFFFF" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 6,
                          }}
                        >
                          <Text style={styles.literalName} numberOfLines={1}>
                            {env.name}
                          </Text>
                          {env.isExtraMoney ? (
                            <View style={styles.literalAutoBadge}>
                              <Text style={styles.literalAutoText}>AUTO</Text>
                            </View>
                          ) : null}
                        </View>
                        <Text style={styles.literalMeta} numberOfLines={1}>
                          {env.isExtraMoney
                            ? 'Remainder & auto expenses'
                            : `Envelope · ${env.currencyCode}`}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.envelopePeekAmount} numberOfLines={1}>
                      {displayMoney(env.balanceMinor, env.currencyCode)}
                    </Text>
                  </View>

                  <View style={styles.literalBottomBar}>
                    <View>
                      <Text style={styles.literalBalanceLabel}>BALANCE</Text>
                      <Text
                        style={styles.literalBalanceAmount}
                        numberOfLines={1}
                      >
                        {displayMoney(env.balanceMinor, env.currencyCode)}
                      </Text>
                    </View>

                    {isHighlighted ? (
                      <View style={styles.tapHintPill}>
                        <Text style={styles.tapHintText}>
                          Tap again for details
                        </Text>
                        <AppIcon
                          name="chevron-right"
                          size={13}
                          color="#FFFFFF"
                        />
                      </View>
                    ) : null}
                  </View>
                </Pressable>
              );
            });
          })()}

          {literalEnvelopes.length > 3 ? (
            <View style={styles.deckPagerRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Previous envelope"
                onPress={() => {
                  const total = literalEnvelopes.length;
                  setStackOffset((prev) => (prev - 1 + total) % total);
                  setHighlightedEnvelopeId(null);
                }}
                style={({ pressed }) => [
                  styles.deckPagerBtn,
                  pressed && styles.pressed,
                ]}
              >
                <AppIcon name="chevron-left" size={14} color={palette.primary} />
                <Text style={styles.deckPagerBtnText}>Prev</Text>
              </Pressable>

              <View style={styles.deckPagerDots}>
                {literalEnvelopes.map((env, idx) => {
                  const active =
                    idx === stackOffset % literalEnvelopes.length;
                  return (
                    <View
                      key={env.id}
                      style={[styles.deckDot, active && styles.deckDotActive]}
                    />
                  );
                })}
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Next envelope"
                onPress={() => {
                  const total = literalEnvelopes.length;
                  setStackOffset((prev) => (prev + 1) % total);
                  setHighlightedEnvelopeId(null);
                }}
                style={({ pressed }) => [
                  styles.deckPagerBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.deckPagerBtnText}>Rotate</Text>
                <AppIcon name="chevron-right" size={14} color={palette.primary} />
              </Pressable>
            </View>
          ) : null}
        </View>
      </View>

      {/* Envelope Details Pop-Up Modal */}
      <Modal
        visible={detailEnvelope !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailEnvelope(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} numberOfLines={1}>
                {detailEnvelope?.name ?? 'Envelope details'}
              </Text>
              <Pressable onPress={() => setDetailEnvelope(null)}>
                <AppIcon name="x" size={18} color={paletteMuted} />
              </Pressable>
            </View>

            {detailEnvelope ? (
              <>
                <View
                  style={[
                    styles.detailHeroBanner,
                    { backgroundColor: detailEnvelope.colorToken },
                  ]}
                >
                  <View style={styles.envelopeHeaderRow}>
                    <Text style={styles.literalBalanceLabel}>
                      CURRENT BALANCE · {detailEnvelope.currencyCode}
                    </Text>
                    {detailEnvelope.isExtraMoney ? (
                      <View style={styles.literalAutoBadge}>
                        <Text style={styles.literalAutoText}>AUTO</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.literalBalanceAmount}>
                    {displayMoney(
                      detailEnvelope.balanceMinor,
                      detailEnvelope.currencyCode
                    )}
                  </Text>
                  <Text style={styles.literalMeta}>
                    {detailEnvelope.isExtraMoney
                      ? 'Unallocated income goes here; expenses deduct here by default.'
                      : 'Custom savings / budget envelope.'}
                  </Text>
                </View>

                <View style={styles.detailStatRow}>
                  <View style={styles.detailStatBox}>
                    <Text style={styles.detailStatLabel}>Allocated</Text>
                    <Text style={styles.detailStatValue} numberOfLines={1}>
                      {displayMoney(
                        detailEnvelope.allocatedMinor,
                        detailEnvelope.currencyCode
                      )}
                    </Text>
                  </View>
                  <View style={styles.detailStatBox}>
                    <Text style={styles.detailStatLabel}>Spent</Text>
                    <Text style={styles.detailStatValue} numberOfLines={1}>
                      {displayMoney(
                        detailEnvelope.spentMinor,
                        detailEnvelope.currencyCode
                      )}
                    </Text>
                  </View>
                </View>
              </>
            ) : null}

            <View style={styles.modalFooter}>
              <Action
                styles={styles}
                label="Close"
                onPress={() => setDetailEnvelope(null)}
              />
              <Action
                styles={styles}
                label="Manage"
                primary
                onPress={() => {
                  setDetailEnvelope(null);
                  router.push('/finance/budget');
                }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Wallets Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionTitleCluster}>
            <View style={styles.sectionIconTile}>
              <AppIcon name="budget" size={15} color={palette.primary} />
            </View>
            <Text accessibilityRole="header" style={styles.sectionEyebrow}>
              Wallets
            </Text>
            <View style={styles.sectionCountPill}>
              <Text style={styles.sectionCountText}>
                {finance.wallets.length}
              </Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={openNewWalletModal}
            style={({ pressed }) => [
              styles.sectionPillBtn,
              pressed && styles.pressed,
            ]}
          >
            <AppIcon name="plus" size={14} color={palette.primary} />
            <Text style={styles.sectionPillBtnText}>Add wallet</Text>
          </Pressable>
        </View>

        {finance.wallets.length === 0 ? (
          <View style={styles.walletEmptyCard}>
            <View style={styles.walletEmptyIcon}>
              <AppIcon name="budget" size={22} color={palette.primary} />
            </View>
            <Text style={styles.walletEmptyTitle}>No wallets yet</Text>
            <Text style={styles.walletEmptyBody}>
              Add cash, bank, or e-wallet accounts. Opening balances
              automatically add to your Available Balance.
            </Text>
            <Action
              styles={styles}
              label="+ Add wallet"
              primary
              onPress={openNewWalletModal}
            />
          </View>
        ) : (
          <View style={styles.walletGrid}>
            {finance.wallets.map((wallet) => {
              const brand = walletBrandTheme(wallet.name, wallet.accountType);
              const typeLabel =
                WALLET_TYPES.find((t) => t.id === wallet.accountType)?.name ??
                wallet.accountType;
              return (
                <Pressable
                  key={wallet.id}
                  accessibilityRole="button"
                  accessibilityHint="Edit wallet"
                  onPress={() =>
                    router.push({
                      pathname: '/finance/accounts/[accountId]',
                      params: { accountId: wallet.id },
                    })
                  }
                  style={({ pressed }) => [
                    styles.walletSquareCard,
                    { backgroundColor: brand.bg },
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.walletCardGlow} />

                  <View style={styles.walletSquareTop}>
                    <View style={styles.walletMonogramBox}>
                      <Text
                        style={[
                          styles.walletMonogramText,
                          { color: brand.badgeText },
                        ]}
                      >
                        {brand.monogram}
                      </Text>
                    </View>
                    <View style={styles.walletTypeBadge}>
                      <Text style={styles.walletTypeText}>{typeLabel}</Text>
                    </View>
                  </View>

                  <View style={styles.walletSquareBody}>
                    <Text style={styles.walletName} numberOfLines={1}>
                      {wallet.name}
                    </Text>
                    <Text style={styles.walletSubText} numberOfLines={1}>
                      {wallet.currencyCode}
                      {wallet.isArchived ? ' · Archived' : ' · Active'}
                    </Text>
                    <Text style={styles.walletBalance} numberOfLines={1}>
                      {displayMoney(wallet.balanceMinor, wallet.currencyCode)}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      {/* Savings Goals Reflection Section */}
      {savingsGoals.length > 0 ? (
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleCluster}>
              <View style={styles.sectionIconTile}>
                <AppIcon name="trending-up" size={15} color={incomeColor} />
              </View>
              <Text accessibilityRole="header" style={styles.sectionEyebrow}>
                Savings
              </Text>
              <View style={styles.sectionCountPill}>
                <Text style={styles.sectionCountText}>
                  {savingsGoals.length}
                </Text>
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/finance/goals')}
              style={({ pressed }) => [
                styles.sectionPillBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.sectionPillBtnText}>Manage</Text>
              <AppIcon name="chevron-right" size={14} color={palette.primary} />
            </Pressable>
          </View>

          {savingsGoals.map((goal) => {
            const pct = Math.min(100, Math.max(0, goal.percentComplete));
            const done = goal.status === 'completed' || pct >= 100;
            return (
              <Pressable
                key={goal.id}
                accessibilityRole="button"
                onPress={() => router.push('/finance/goals')}
                style={({ pressed }) => [
                  styles.envelopeCard,
                  {
                    borderLeftWidth: 4,
                    borderLeftColor: done ? incomeColor : palette.ctaPrimary,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.envelopeTopRow}>
                  <Text style={styles.envelopeName} numberOfLines={1}>
                    {goal.name}
                  </Text>
                  <Text
                    style={[
                      styles.envelopeLeftText,
                      done && { color: incomeColor },
                    ]}
                  >
                    {done ? 'Reached' : `${goal.percentComplete}%`}
                  </Text>
                </View>

                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${pct}%`,
                        backgroundColor: done ? incomeColor : palette.ctaPrimary,
                      },
                    ]}
                  />
                </View>

                <Text style={styles.envelopeSpentText}>
                  {displayMoney(goal.savedMinor, goal.currencyCode)} of{' '}
                  {displayMoney(goal.targetMinor, goal.currencyCode)}
                  {goal.targetDate ? ` · Target ${goal.targetDate}` : ''}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <Modal
        visible={newWalletOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setNewWalletOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New wallet</Text>
              <Pressable onPress={() => setNewWalletOpen(false)}>
                <AppIcon name="x" size={18} color={paletteMuted} />
              </Pressable>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Popular wallets</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.walletPresetScroll}
              >
                {WALLET_PRESETS.map((preset) => {
                  const selected =
                    wName.trim().toLowerCase() === preset.name.toLowerCase();
                  return (
                    <Pressable
                      key={preset.name}
                      onPress={() => {
                        setWName(preset.name);
                        setWType(preset.type);
                      }}
                      style={[
                        styles.walletPresetChip,
                        selected && {
                          backgroundColor: preset.bg,
                          borderColor: preset.bg,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.walletPresetDot,
                          {
                            backgroundColor:
                              preset.accent ?? (selected ? '#FFFFFF' : preset.bg),
                          },
                        ]}
                      />
                      <Text
                        style={[
                          styles.walletPresetText,
                          selected && { color: '#FFFFFF' },
                        ]}
                      >
                        {preset.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Wallet name</Text>
              <TextInput
                value={wName}
                onChangeText={setWName}
                placeholder="e.g. GCash, Maya, MariBank, BDO"
                placeholderTextColor={paletteMuted}
                style={styles.input}
                maxLength={120}
              />
            </View>

            <Choices
              styles={styles}
              label="Wallet type"
              items={WALLET_TYPES}
              selected={wType}
              onChange={setWType}
              disabled={wSaving}
            />

            <View style={styles.field}>
              <Text style={styles.label}>Currency code</Text>
              <TextInput
                value={wCurrency}
                onChangeText={setWCurrency}
                maxLength={3}
                autoCapitalize="characters"
                autoCorrect={false}
                style={styles.input}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Opening balance</Text>
              <TextInput
                value={wOpening}
                onChangeText={setWOpening}
                placeholder="0.00"
                placeholderTextColor={paletteMuted}
                keyboardType="decimal-pad"
                style={styles.input}
              />
            </View>

            {wError ? <Text style={styles.error}>{wError}</Text> : null}

            <View style={styles.modalFooter}>
              <Action
                styles={styles}
                label="Cancel"
                onPress={() => setNewWalletOpen(false)}
              />
              <Action
                styles={styles}
                label={wSaving ? 'Saving...' : 'Save wallet'}
                primary
                disabled={wSaving}
                onPress={() => void handleCreateWallet()}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={newEnvOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setNewEnvOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New envelope</Text>
              <Pressable onPress={() => setNewEnvOpen(false)}>
                <AppIcon name="x" size={18} color={paletteMuted} />
              </Pressable>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Envelope name</Text>
              <TextInput
                value={newEnvName}
                onChangeText={setNewEnvName}
                placeholder="e.g. Savings, Bills, Groceries"
                placeholderTextColor={paletteMuted}
                style={styles.input}
                maxLength={60}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Envelope color</Text>
              <View style={styles.swatchRow}>
                {ENVELOPE_PALETTE.map((hex) => {
                  const selected = newEnvColor === hex;
                  return (
                    <Pressable
                      key={hex}
                      onPress={() => setNewEnvColor(hex)}
                      style={[
                        styles.swatch,
                        { backgroundColor: hex },
                        selected && styles.swatchSelected,
                      ]}
                    >
                      {selected ? (
                        <AppIcon name="check" size={16} color="#FFFFFF" />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {newEnvError ? (
              <Text style={styles.error}>{newEnvError}</Text>
            ) : null}

            <View style={styles.modalFooter}>
              <Action
                styles={styles}
                label="Cancel"
                onPress={() => setNewEnvOpen(false)}
              />
              <Action
                styles={styles}
                label={savingEnv ? 'Saving...' : 'Create'}
                primary
                disabled={savingEnv}
                onPress={() => void handleCreateEnvelope()}
              />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

function WalletForm({ styles, finance }: { styles: Styles; finance: Finance }) {
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('cash');
  const [currency, setCurrency] = useState(DEFAULT_CURRENCY_CODE);
  const [opening, setOpening] = useState('');
  return (
    <View style={styles.form}>
      <Field
        styles={styles}
        label="Wallet name"
        value={name}
        onChangeText={setName}
        maxLength={120}
        editable={!finance.busy}
      />
      <Choices
        styles={styles}
        label="Wallet type"
        items={WALLET_TYPES}
        selected={type}
        onChange={setType}
        disabled={finance.busy}
      />
      <Field
        styles={styles}
        label="Currency code"
        value={currency}
        onChangeText={setCurrency}
        maxLength={3}
        autoCapitalize="characters"
        autoCorrect={false}
        editable={!finance.busy}
      />
      <Field
        styles={styles}
        label="Opening balance"
        value={opening}
        onChangeText={setOpening}
        keyboardType="numbers-and-punctuation"
        maxLength={22}
        editable={!finance.busy}
      />
      <Action
        styles={styles}
        label="Save wallet"
        primary
        disabled={finance.busy}
        onPress={() => finance.saveWallet(name, type, currency, opening)}
      />
    </View>
  );
}

function CategoryForm({
  styles,
  finance,
}: {
  styles: Styles;
  finance: Finance;
}) {
  const [name, setName] = useState('');
  const [kind, setKind] = useState<CategoryKind>('expense');
  const [parent, setParent] = useState('');
  const parents = finance.categories.filter(
    (category) => category.kind === kind
  );
  return (
    <View style={styles.form}>
      <Field
        styles={styles}
        label="Category name"
        value={name}
        onChangeText={setName}
        maxLength={120}
        editable={!finance.busy}
      />
      <Choices
        styles={styles}
        label="Category type"
        items={CATEGORY_TYPES}
        selected={kind}
        onChange={(value) => {
          setKind(value);
          setParent('');
        }}
        disabled={finance.busy}
      />
      {parents.length > 0 ? (
        <Choices
          styles={styles}
          label="Parent category"
          items={[{ id: '', name: 'None' }, ...parents]}
          selected={parent}
          onChange={setParent}
          disabled={finance.busy}
        />
      ) : null}
      <Action
        styles={styles}
        label="Save category"
        primary
        disabled={finance.busy || !!finance.loadError}
        onPress={() => finance.saveCategory(name, kind, parent || undefined)}
      />
    </View>
  );
}

function TransactionForm({
  styles,
  finance,
}: {
  styles: Styles;
  finance: Finance;
}) {
  const [draft, setDraft] = useState<FinanceDraft>({
    kind: 'expense',
    wallet: finance.wallets[0]?.id ?? '',
    destination: '',
    category: '',
    envelope: '',
    amount: '',
    date: localDateLabel(),
    memo: '',
  });
  const request = useRef<TransactionRequest | null>(null);
  const wallet = finance.wallets.find((item) => item.id === draft.wallet);
  const destinations = finance.wallets.filter(
    (item) =>
      item.id !== draft.wallet && item.currencyCode === wallet?.currencyCode
  );
  const categories = finance.categories.filter(
    (item) => item.kind === draft.kind
  );
  const envelopes = finance.envelopes.filter(
    (item) => item.currencyCode === wallet?.currencyCode
  );

  function update(change: Partial<FinanceDraft>) {
    finance.clearOverspend();
    setDraft((value) => ({ ...value, ...change }));
  }

  if (finance.pendingOverspend) {
    const overspend = finance.pendingOverspend;
    const amountMinor = overspend.requestedMinor;
    const projectedWalletMinor = wallet
      ? wallet.balanceMinor - amountMinor
      : 0;

    return (
      <View style={styles.form}>
        <Text style={styles.subHeaderText}>
          {wallet?.name ?? 'Wallet'} · {draft.date}
        </Text>

        <View style={styles.reviewCard}>
          <Text style={styles.reviewAmount}>
            {formatMinorToMoney(amountMinor, overspend.currencyCode)}
          </Text>

          <View style={styles.reviewRow}>
            <Text style={styles.reviewRowLabel}>Budget envelope</Text>
            <Text style={styles.reviewRowValue}>{overspend.envelopeName}</Text>
          </View>

          {wallet ? (
            <View style={styles.reviewRow}>
              <Text style={styles.reviewRowLabel}>Wallet after posting</Text>
              <Text style={styles.reviewRowValue}>
                {formatMinorToMoney(
                  projectedWalletMinor,
                  overspend.currencyCode
                )}
              </Text>
            </View>
          ) : null}
        </View>

        <View accessibilityRole="alert" style={styles.overspendBanner}>
          <Text style={styles.overspendBannerTitle}>
            {formatMinorToMoney(
              overspend.shortfallMinor,
              overspend.currencyCode
            )}{' '}
            over budget
          </Text>
          <Text style={styles.overspendBannerBody}>
            {overspend.envelopeName} has{' '}
            {formatMinorToMoney(
              overspend.currentAvailableMinor,
              overspend.currencyCode
            )}{' '}
            left. This expense will leave the envelope at{' '}
            {formatMinorToMoney(
              overspend.projectedAvailableMinor,
              overspend.currencyCode
            )}
            .
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: finance.busy }}
          disabled={finance.busy}
          onPress={() => {
            request.current = transactionRequest(draft, request.current);
            void finance.saveTransaction(draft, request.current, true);
          }}
          style={({ pressed }) => [
            styles.ctaButton,
            pressed && styles.pressed,
            finance.busy && styles.disabled,
          ]}
        >
          <Text style={styles.ctaButtonLabel}>Post expense anyway</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          disabled={finance.busy}
          onPress={finance.clearOverspend}
          style={({ pressed }) => [
            styles.secondaryFullButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.secondaryFullLabel}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.form}>
      <Text style={styles.subHeaderText}>{draft.date}</Text>

      <Choices
        styles={styles}
        label="Type"
        items={TRANSACTION_TYPES}
        selected={draft.kind}
        onChange={(kind) =>
          update({ kind, destination: '', category: '', envelope: '' })
        }
        disabled={finance.busy}
      />

      <Field
        styles={styles}
        label={wallet ? `Amount (${wallet.currencyCode})` : 'Amount'}
        value={draft.amount}
        onChangeText={(amount) => update({ amount })}
        placeholder="0.00"
        keyboardType="decimal-pad"
        maxLength={22}
        editable={!finance.busy}
      />

      <Choices
        styles={styles}
        label={draft.kind === 'transfer' ? 'Source wallet' : 'Account'}
        items={finance.wallets}
        selected={draft.wallet}
        onChange={(selected) =>
          update({ wallet: selected, destination: '', envelope: '' })
        }
        disabled={finance.busy}
      />

      {finance.wallets.length === 0 ? (
        <Text style={styles.muted}>Add a wallet from Budget first.</Text>
      ) : null}

      {draft.kind === 'transfer' ? (
        wallet && destinations.length > 0 ? (
          <Choices
            styles={styles}
            label="Destination wallet"
            items={destinations}
            selected={draft.destination}
            onChange={(destination) => update({ destination })}
            disabled={finance.busy}
          />
        ) : wallet ? (
          <Text style={styles.muted}>
            Add another wallet in {wallet.currencyCode} to transfer money.
          </Text>
        ) : null
      ) : categories.length > 0 ? (
        <Choices
          styles={styles}
          label="Category"
          items={categories}
          selected={draft.category}
          onChange={(category) => update({ category })}
          disabled={finance.busy}
        />
      ) : (
        <Text style={styles.muted}>
          Add a category for {draft.kind} from Budget first.
        </Text>
      )}

      {draft.kind === 'expense' && wallet && envelopes.length > 0 ? (
        <Choices
          styles={styles}
          label="Budget envelope"
          items={[{ id: '', name: 'None' }, ...envelopes]}
          selected={draft.envelope}
          onChange={(envelope) => update({ envelope })}
          disabled={finance.busy}
        />
      ) : null}

      <Field
        styles={styles}
        label="Date (YYYY-MM-DD)"
        value={draft.date}
        onChangeText={(date) => update({ date })}
        keyboardType="numbers-and-punctuation"
        maxLength={10}
        editable={!finance.busy}
      />

      <Field
        styles={styles}
        label="Note (optional)"
        value={draft.memo}
        onChangeText={(memo) => update({ memo })}
        placeholder="e.g., Market supplies"
        maxLength={240}
        editable={!finance.busy}
      />

      <Pressable
        accessibilityRole="button"
        accessibilityState={{
          disabled:
            finance.busy ||
            !!finance.loadError ||
            !draft.wallet ||
            !(draft.kind === 'transfer' ? draft.destination : draft.category),
        }}
        disabled={
          finance.busy ||
          !!finance.loadError ||
          !draft.wallet ||
          !(draft.kind === 'transfer' ? draft.destination : draft.category)
        }
        onPress={() => {
          request.current = transactionRequest(draft, request.current);
          void finance.saveTransaction(draft, request.current, false);
        }}
        style={({ pressed }) => [
          styles.ctaButton,
          pressed && styles.pressed,
          (finance.busy ||
            !!finance.loadError ||
            !draft.wallet ||
            !(draft.kind === 'transfer'
              ? draft.destination
              : draft.category)) &&
            styles.disabled,
        ]}
      >
        <Text style={styles.ctaButtonLabel}>
          {draft.kind === 'expense' ? 'Review expense' : 'Save transaction'}
        </Text>
      </Pressable>
    </View>
  );
}

function WalletEditForm({
  styles,
  finance,
  wallet,
}: {
  styles: Styles;
  finance: Finance;
  wallet: AccountBalance;
}) {
  const [name, setName] = useState(wallet.name);
  const [archive, setArchive] = useState(
    wallet.isArchived ? 'archived' : 'active'
  );
  return (
    <View style={styles.form}>
      <Field
        styles={styles}
        label="Wallet name"
        value={name}
        onChangeText={setName}
        maxLength={120}
        editable={!finance.busy}
      />
      <Text style={styles.muted}>
        Balance {formatMinorToMoney(wallet.balanceMinor, wallet.currencyCode)} ·{' '}
        {wallet.currencyCode}
      </Text>
      <Choices
        styles={styles}
        label="Wallet status"
        items={[
          { id: 'active', name: 'Active' },
          { id: 'archived', name: 'Archived' },
        ]}
        selected={archive}
        onChange={setArchive}
        disabled={finance.busy}
      />
      <Text style={styles.muted}>
        Archived wallets keep their balance and history. Restore one to use it
        in new transactions.
      </Text>
      <Action
        styles={styles}
        label="Save wallet"
        primary
        disabled={finance.busy}
        onPress={() => {
          void finance.updateWallet(wallet.id, name, archive === 'archived');
        }}
      />
    </View>
  );
}

function CategoryEditForm({
  styles,
  finance,
  category,
}: {
  styles: Styles;
  finance: Finance;
  category: FinanceCategory;
}) {
  const [name, setName] = useState(category.name);
  const [parent, setParent] = useState(category.parentId ?? '');
  const parents = categoryParentOptions(
    finance.categories,
    category.kind,
    category.id
  );
  return (
    <View style={styles.form}>
      <Field
        styles={styles}
        label="Category name"
        value={name}
        onChangeText={setName}
        maxLength={120}
        editable={!finance.busy}
      />
      <Text style={styles.muted}>{ACTIVITY_LABEL[category.kind]} category</Text>
      <Choices
        styles={styles}
        label="Parent category"
        items={[{ id: '', name: 'None' }, ...parents]}
        selected={parent}
        onChange={setParent}
        disabled={finance.busy}
      />
      <Action
        styles={styles}
        label="Save category"
        primary
        disabled={finance.busy || !!finance.loadError}
        onPress={() => {
          void finance.updateCategory(category.id, name, parent || undefined);
        }}
      />
    </View>
  );
}

type ScreenProps = { page: FinancePage; id?: string };

export function FinanceScreen({ page, id }: ScreenProps) {
  const { status } = useAuth();
  return status === 'unlocked' ? (
    <UnlockedFinanceScreen page={page} id={id} />
  ) : null;
}

function UnlockedFinanceScreen({ page, id }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const { palette, isDark, preferences } = usePreferences();
  const styles = getFinanceStyles(palette, preferences.largeText, isDark);
  const finance = useFinance(page);
  const [refreshTick, setRefreshTick] = useState(0);
  const [fabMenuOpen, setFabMenuOpen] = useState(false);
  const [quickModal, setQuickModal] = useState<
    'income' | 'expense' | 'receipt' | 'transfer' | null
  >(null);

  const [qSource, setQSource] = useState('');
  const [qAmount, setQAmount] = useState('');
  const [qCategory, setQCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [qWalletId, setQWalletId] = useState('');
  const [qNotes, setQNotes] = useState('');
  const [qReceiptUri, setQReceiptUri] = useState<string | null>(null);
  const [qFromWalletId, setQFromWalletId] = useState('');
  const [qToWalletId, setQToWalletId] = useState('');
  const [qError, setQError] = useState<string | null>(null);
  const [qSaving, setQSaving] = useState(false);

  const primaryCurrency =
    finance.summary?.currencies[0]?.currencyCode ?? DEFAULT_CURRENCY_CODE;
  const activeWallets = finance.wallets.filter((w) => !w.isArchived);

  function openQuickModal(
    kind: 'income' | 'expense' | 'receipt' | 'transfer'
  ) {
    setFabMenuOpen(false);
    setQSource('');
    setQAmount('');
    setQCategory(
      kind === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
    );
    setQWalletId(activeWallets[0]?.id ?? '');
    setQNotes('');
    setQReceiptUri(null);
    setQFromWalletId(activeWallets[0]?.id ?? '');
    setQToWalletId(activeWallets[1]?.id ?? '');
    setQError(null);
    setQuickModal(kind);
  }

  async function pickReceiptImage(fromCamera: boolean) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const ImagePicker = require('expo-image-picker') as {
        requestCameraPermissionsAsync: () => Promise<{ granted: boolean }>;
        requestMediaLibraryPermissionsAsync: () => Promise<{ granted: boolean }>;
        launchCameraAsync: (opts: {
          quality?: number;
        }) => Promise<{ canceled: boolean; assets?: { uri: string }[] }>;
        launchImageLibraryAsync: (opts: {
          mediaTypes?: string[];
          quality?: number;
        }) => Promise<{ canceled: boolean; assets?: { uri: string }[] }>;
      };
      const perm = fromCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        setQError('Allow camera or photo permission to scan a receipt.');
        return;
      }
      const res = fromCamera
        ? await ImagePicker.launchCameraAsync({ quality: 0.75 })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 0.75,
          });
      if (!res.canceled && res.assets?.[0]?.uri) {
        setQReceiptUri(res.assets[0].uri);
        setQError(null);
      }
    } catch {
      setQError('Receipt capture requires expo-image-picker in the build.');
    }
  }

  async function handleSaveQuickCashflow() {
    if (qSaving) return;
    const parsed = parseMoneyInputToMinor(qAmount, false, primaryCurrency);
    if (!parsed.ok) {
      setQError(parsed.error);
      return;
    }
    setQSaving(true);
    setQError(null);
    const noteText =
      quickModal === 'receipt'
        ? [qNotes.trim(), qReceiptUri ? 'Receipt attached' : 'Scanned receipt']
            .filter(Boolean)
            .join(' · ')
        : qNotes.trim();
    const res =
      quickModal === 'income'
        ? await saveIncomeRecord({
            source: qSource.trim() || qCategory,
            amountMinor: parsed.data,
            currencyCode: primaryCurrency,
            categoryName: qCategory,
            occurredAt: Date.now(),
            notes: noteText,
            accountId: qWalletId || undefined,
            allocations: [],
          })
        : await saveExpenseRecord({
            source: qSource.trim() || qCategory,
            amountMinor: parsed.data,
            currencyCode: primaryCurrency,
            categoryName: qCategory,
            occurredAt: Date.now(),
            notes: noteText,
            accountId: qWalletId || undefined,
          });
    setQSaving(false);
    if (!res.ok) {
      setQError(res.error);
      return;
    }
    setQuickModal(null);
    setRefreshTick((t) => t + 1);
    finance.retry();
  }

  async function handleSaveQuickTransfer(occurredAt: number, requestId: string) {
    if (qSaving) return;
    if (!qFromWalletId || !qToWalletId) {
      setQError('Select both source and destination wallets.');
      return;
    }
    if (qFromWalletId === qToWalletId) {
      setQError('Choose two different wallets for transfer.');
      return;
    }
    const fromWallet = activeWallets.find((w) => w.id === qFromWalletId);
    const parsed = parseMoneyInputToMinor(
      qAmount,
      false,
      fromWallet?.currencyCode ?? primaryCurrency
    );
    if (!parsed.ok) {
      setQError(parsed.error);
      return;
    }
    setQSaving(true);
    setQError(null);
    const res = await postTransaction({
      kind: 'transfer',
      accountId: qFromWalletId,
      destinationAccountId: qToWalletId,
      amountMinor: parsed.data,
      occurredAt,
      requestId,
      memo: qNotes.trim() || undefined,
    });
    setQSaving(false);
    if (!res.ok) {
      setQError(res.error);
      return;
    }
    setQuickModal(null);
    setRefreshTick((t) => t + 1);
    finance.retry();
  }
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

  return (
    <SafeAreaView style={styles.safeArea}>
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
          style={styles.backIconButton}
        >
          <AppIcon name="arrow-left" color={palette.primary} size={20} />
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>
          {headerTitle}
        </Text>
        {page === 'overview' ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open Finance Tools"
            onPress={() => router.push('/finance/tools')}
            style={({ pressed }) => [
              styles.headerToolBtn,
              pressed && styles.pressed,
            ]}
          >
            <AppIcon name="layout-grid" color={palette.primary} size={16} />
            <Text style={styles.headerToolBtnText}>Tools</Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        {finance.loading ? (
          <ActivityIndicator
            accessibilityLabel="Loading finance"
            color={palette.primary}
          />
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

        {page === 'overview'
          ? (!finance.loading || finance.wallets.length > 0) && (
              <Overview
                styles={styles}
                finance={finance}
                paletteMuted={palette.muted}
                isDark={isDark}
                refreshTick={refreshTick}
              />
            )
          : null}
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
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quick budget actions"
            onPress={() => setFabMenuOpen((prev) => !prev)}
            style={({ pressed }) => [
              styles.fab,
              { bottom: Math.max(insets.bottom, 16) + 8 },
              pressed && styles.pressed,
            ]}
          >
            <AppIcon
              name={fabMenuOpen ? 'x' : 'plus'}
              size={24}
              color="#FFFFFF"
            />
          </Pressable>

          {/* FAB Speed-Dial Pop-up Menu */}
          <Modal
            visible={fabMenuOpen}
            transparent
            animationType="fade"
            onRequestClose={() => setFabMenuOpen(false)}
          >
            <Pressable
              style={[
                styles.fabMenuBackdrop,
                { paddingBottom: Math.max(insets.bottom, 16) + 78 },
              ]}
              onPress={() => setFabMenuOpen(false)}
            >
              <Pressable
                style={styles.fabMenuSheet}
                onPress={() => undefined}
              >
                <Pressable
                  accessibilityRole="button"
                  onPress={() => openQuickModal('income')}
                  style={({ pressed }) => [
                    styles.fabMenuItem,
                    pressed && styles.pressed,
                  ]}
                >
                  <View
                    style={[
                      styles.fabMenuIcon,
                      { backgroundColor: isDark ? '#122B1E' : '#ECFDF3' },
                    ]}
                  >
                    <AppIcon
                      name="trending-up"
                      size={18}
                      color={isDark ? '#4ADE80' : '#15803D'}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fabMenuTitle}>Add income</Text>
                    <Text style={styles.fabMenuSub}>
                      Quick log earnings
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => openQuickModal('expense')}
                  style={({ pressed }) => [
                    styles.fabMenuItem,
                    pressed && styles.pressed,
                  ]}
                >
                  <View
                    style={[
                      styles.fabMenuIcon,
                      { backgroundColor: isDark ? '#351420' : '#FFF1F2' },
                    ]}
                  >
                    <AppIcon
                      name="trending-down"
                      size={18}
                      color={isDark ? '#FB7185' : '#BE123C'}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fabMenuTitle}>Add expense</Text>
                    <Text style={styles.fabMenuSub}>
                      Quick log to Extra Money
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => openQuickModal('receipt')}
                  style={({ pressed }) => [
                    styles.fabMenuItem,
                    pressed && styles.pressed,
                  ]}
                >
                  <View
                    style={[
                      styles.fabMenuIcon,
                      { backgroundColor: isDark ? '#2B1B46' : '#F3E8FF' },
                    ]}
                  >
                    <AppIcon
                      name="notes"
                      size={18}
                      color={palette.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fabMenuTitle}>Scan receipt</Text>
                    <Text style={styles.fabMenuSub}>
                      Capture &amp; log expense
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => openQuickModal('transfer')}
                  style={({ pressed }) => [
                    styles.fabMenuItem,
                    pressed && styles.pressed,
                  ]}
                >
                  <View
                    style={[
                      styles.fabMenuIcon,
                      { backgroundColor: isDark ? '#172554' : '#EFF6FF' },
                    ]}
                  >
                    <AppIcon
                      name="refresh-cw"
                      size={18}
                      color={isDark ? '#60A5FA' : '#2563EB'}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fabMenuTitle}>Transfer funds</Text>
                    <Text style={styles.fabMenuSub}>Move between wallets</Text>
                  </View>
                </Pressable>
              </Pressable>
            </Pressable>
          </Modal>

          {/* Quick Add Expense / Scan Receipt / Transfer Pop-up Modal */}
          <Modal
            visible={quickModal !== null}
            transparent
            animationType="fade"
            onRequestClose={() => setQuickModal(null)}
          >
            <View style={styles.modalBackdrop}>
              <View style={styles.modalCard}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>
                    {quickModal === 'income'
                      ? 'Add income'
                      : quickModal === 'receipt'
                        ? 'Scan receipt'
                        : quickModal === 'transfer'
                          ? 'Transfer funds'
                          : 'Add expense'}
                  </Text>
                  <Pressable onPress={() => setQuickModal(null)}>
                    <AppIcon name="x" size={18} color={palette.muted} />
                  </Pressable>
                </View>

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={{ gap: 14 }}
                >
                  {quickModal === 'receipt' ? (
                    <View style={{ gap: 10 }}>
                      <View style={styles.receiptPreviewBox}>
                        {qReceiptUri ? (
                          <Image
                            source={{ uri: qReceiptUri }}
                            style={styles.receiptPreviewImg}
                            resizeMode="cover"
                          />
                        ) : (
                          <>
                            <AppIcon
                              name="notes"
                              size={24}
                              color={palette.primary}
                            />
                            <Text style={styles.muted}>
                              Capture or choose a receipt photo
                            </Text>
                          </>
                        )}
                      </View>
                      <View style={styles.receiptActionRow}>
                        <Action
                          styles={styles}
                          label="Take photo"
                          onPress={() => void pickReceiptImage(true)}
                        />
                        <Action
                          styles={styles}
                          label="Choose photo"
                          onPress={() => void pickReceiptImage(false)}
                        />
                      </View>
                    </View>
                  ) : null}

                  {quickModal === 'transfer' ? (
                    <>
                      {activeWallets.length < 2 ? (
                        <Text style={styles.muted}>
                          Add at least two active wallets to transfer funds.
                        </Text>
                      ) : (
                        <>
                          <Choices
                            styles={styles}
                            label="From wallet"
                            items={activeWallets.map((w) => ({
                              id: w.id,
                              name: w.name,
                            }))}
                            selected={qFromWalletId}
                            onChange={setQFromWalletId}
                            disabled={qSaving}
                          />
                          <Choices
                            styles={styles}
                            label="To wallet"
                            items={activeWallets
                              .filter((w) => w.id !== qFromWalletId)
                              .map((w) => ({ id: w.id, name: w.name }))}
                            selected={qToWalletId}
                            onChange={setQToWalletId}
                            disabled={qSaving}
                          />
                        </>
                      )}

                      <View style={styles.field}>
                        <Text style={styles.label}>
                          Amount ({primaryCurrency})
                        </Text>
                        <TextInput
                          value={qAmount}
                          onChangeText={setQAmount}
                          placeholder="0.00"
                          placeholderTextColor={palette.muted}
                          keyboardType="decimal-pad"
                          style={styles.input}
                        />
                      </View>

                      <View style={styles.field}>
                        <Text style={styles.label}>Memo (optional)</Text>
                        <TextInput
                          value={qNotes}
                          onChangeText={setQNotes}
                          placeholder="e.g. Move to GCash"
                          placeholderTextColor={palette.muted}
                          style={styles.input}
                          maxLength={120}
                        />
                      </View>
                    </>
                  ) : (
                    <>
                      <View style={styles.field}>
                        <Text style={styles.label}>
                          Amount ({primaryCurrency})
                        </Text>
                        <TextInput
                          value={qAmount}
                          onChangeText={setQAmount}
                          placeholder="0.00"
                          placeholderTextColor={palette.muted}
                          keyboardType="decimal-pad"
                          style={styles.input}
                        />
                      </View>

                      <View style={styles.field}>
                        <Text style={styles.label}>
                          {quickModal === 'income'
                            ? 'Source / Title'
                            : 'Merchant / Title'}
                        </Text>
                        <TextInput
                          value={qSource}
                          onChangeText={setQSource}
                          placeholder={
                            quickModal === 'income'
                              ? 'e.g. Salary, Freelance, Bonus'
                              : 'e.g. Coffee, Grab, Groceries'
                          }
                          placeholderTextColor={palette.muted}
                          style={styles.input}
                          maxLength={120}
                        />
                      </View>

                      {activeWallets.length > 0 ? (
                        <Choices
                          styles={styles}
                          label={
                            quickModal === 'income'
                              ? 'Receive in wallet'
                              : 'Pay from wallet'
                          }
                          items={activeWallets.map((w) => ({
                            id: w.id,
                            name: w.name,
                          }))}
                          selected={qWalletId}
                          onChange={setQWalletId}
                          disabled={qSaving}
                        />
                      ) : null}

                      <Choices
                        styles={styles}
                        label="Category"
                        items={(quickModal === 'income'
                          ? INCOME_CATEGORIES
                          : EXPENSE_CATEGORIES
                        ).map((c) => ({
                          id: c,
                          name: c,
                        }))}
                        selected={qCategory}
                        onChange={setQCategory}
                        disabled={qSaving}
                      />

                      <View style={styles.field}>
                        <Text style={styles.label}>Notes (optional)</Text>
                        <TextInput
                          value={qNotes}
                          onChangeText={setQNotes}
                          placeholder="Add details..."
                          placeholderTextColor={palette.muted}
                          style={styles.input}
                          maxLength={160}
                        />
                      </View>
                    </>
                  )}

                  {qError ? <Text style={styles.error}>{qError}</Text> : null}
                </ScrollView>

                <View style={styles.modalFooter}>
                  <Action
                    styles={styles}
                    label="Cancel"
                    onPress={() => setQuickModal(null)}
                  />
                  <Action
                    styles={styles}
                    label={
                      qSaving
                        ? 'Saving...'
                        : quickModal === 'transfer'
                          ? 'Transfer'
                          : quickModal === 'income'
                            ? 'Save income'
                            : 'Save expense'
                    }
                    primary
                    disabled={
                      qSaving ||
                      (quickModal === 'transfer' && activeWallets.length < 2)
                    }
                    onPress={() => {
                      if (quickModal === 'transfer') {
                        void handleSaveQuickTransfer(Date.now(), createRecordId());
                      } else {
                        void handleSaveQuickCashflow();
                      }
                    }}
                  />
                </View>
              </View>
            </View>
          </Modal>
        </>
      ) : null}
    </SafeAreaView>
  );
}
