import { useRef, useState } from 'react';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import type {
  AccountBalance,
  FinanceCategory,
} from '../logic/finance/financeCatalog';
import type { AccountType, CategoryKind } from '../logic/finance/financeTypes';
import {
  DEFAULT_CURRENCY_CODE,
  formatMinorToMoney,
  parseMoneyToMinor,
} from '../logic/finance/moneyMath';
import { useBudget } from '../logic/finance/useBudget';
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
}: {
  styles: Styles;
  finance: Finance;
  paletteMuted: string;
}) {
  const budget = useBudget();
  const [showMore, setShowMore] = useState(false);

  const primaryCurrency = finance.summary?.currencies[0];
  const currencyCode = primaryCurrency?.currencyCode ?? DEFAULT_CURRENCY_CODE;
  const totalWalletMinor = primaryCurrency?.totalWalletMinor ?? 0;
  const activeWallets = finance.wallets.filter((w) => !w.isArchived);
  const primaryWalletName =
    activeWallets.length === 0
      ? 'No wallet yet'
      : activeWallets.length === 1
        ? activeWallets[0].name
        : `${activeWallets.length} active wallets`;

  const envelopes = budget.snapshot?.envelopes ?? [];

  return (
    <>
      <Text style={styles.subHeaderText}>
        {formatMonthDisplay(finance.summary?.monthLabel)}
      </Text>

      <View style={styles.heroCard}>
        <Text style={styles.heroEyebrow}>
          Account balance · {currencyCode}
        </Text>
        <Text style={styles.heroAmount}>
          {formatMinorToMoney(totalWalletMinor, currencyCode)}
        </Text>
        <Text style={styles.heroSubtitle}>{primaryWalletName}</Text>
      </View>

      {finance.summary && finance.summary.pendingBillsCount > 0 ? (
        <View style={styles.overspendBanner}>
          <Text style={styles.overspendBannerTitle}>
            {finance.summary.pendingBillsCount === 1
              ? '1 recurring bill pending'
              : `${finance.summary.pendingBillsCount} recurring bills pending`}
          </Text>
          <Text style={styles.overspendBannerBody}>
            Review and approve pending bills in Recurring.
          </Text>
        </View>
      ) : null}

      <View style={styles.section}>
        <View style={styles.sectionBar}>
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            Budget envelopes
          </Text>
          <Action
            styles={styles}
            label="Manage"
            onPress={() => router.push('/finance/budget')}
          />
        </View>

        {envelopes.length === 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/finance/budget')}
            style={({ pressed }) => [
              styles.envelopeCard,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.envelopeTopRow}>
              <Text style={styles.envelopeName}>No envelopes yet</Text>
              <Text style={styles.envelopeLeftText}>Set up →</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: '0%' }]} />
            </View>
            <Text style={styles.envelopeSpentText}>
              Create monthly envelopes like Groceries or Transport.
            </Text>
          </Pressable>
        ) : (
          envelopes.map((envelope) => {
            const totalBudget =
              envelope.openingMinor + envelope.allocatedMinor;
            const isOver = envelope.remainingMinor < 0;
            const ratio =
              totalBudget > 0
                ? Math.min(1, Math.max(0, envelope.spentMinor / totalBudget))
                : isOver
                  ? 1
                  : 0;

            return (
              <Pressable
                key={envelope.id}
                accessibilityRole="button"
                onPress={() => router.push('/finance/budget')}
                style={({ pressed }) => [
                  styles.envelopeCard,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.envelopeTopRow}>
                  <Text style={styles.envelopeName} numberOfLines={1}>
                    {envelope.name}
                  </Text>
                  <Text
                    style={
                      isOver
                        ? styles.envelopeOverText
                        : styles.envelopeLeftText
                    }
                  >
                    {isOver
                      ? `${formatMinorToMoney(
                          Math.abs(envelope.remainingMinor),
                          envelope.currencyCode
                        )} over budget`
                      : `${formatMinorToMoney(
                          envelope.remainingMinor,
                          envelope.currencyCode
                        )} left`}
                  </Text>
                </View>

                <View style={styles.progressTrack}>
                  <View
                    style={[
                      isOver ? styles.progressFillOver : styles.progressFill,
                      { width: `${Math.round(ratio * 100)}%` },
                    ]}
                  />
                </View>

                <Text style={styles.envelopeSpentText}>
                  {formatMinorToMoney(
                    envelope.spentMinor,
                    envelope.currencyCode
                  )}{' '}
                  spent of{' '}
                  {formatMinorToMoney(totalBudget, envelope.currencyCode)}
                </Text>
              </Pressable>
            );
          })
        )}
      </View>

      <View style={styles.collapsibleCard}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setShowMore((open) => !open)}
          style={styles.collapsibleHeader}
        >
          <Text style={styles.rowTitle}>
            Wallets, activity & finance tools
          </Text>
          <AppIcon
            name={showMore ? 'chevron-down' : 'chevron-right'}
            color={paletteMuted}
            size={18}
          />
        </Pressable>

        {showMore ? (
          <View style={styles.collapsibleBody}>
            <View style={styles.choices}>
              <Action
                styles={styles}
                label="Envelopes"
                onPress={() => router.push('/finance/budget')}
              />
              <Action
                styles={styles}
                label="Recurring"
                onPress={() => router.push('/finance/recurring')}
              />
              <Action
                styles={styles}
                label="Calculator"
                onPress={() => router.push('/finance/calculator')}
              />
              <Action
                styles={styles}
                label="Goals"
                onPress={() => router.push('/finance/goals')}
              />
              <Action
                styles={styles}
                label="Reports"
                onPress={() => router.push('/finance/reports')}
              />
            </View>

            <View style={styles.section}>
              <View style={styles.sectionBar}>
                <Text accessibilityRole="header" style={styles.label}>
                  Wallets
                </Text>
                <Action
                  styles={styles}
                  label="+ Add wallet"
                  onPress={() => router.push('/finance/accounts/new')}
                />
              </View>
              {finance.wallets.length === 0 ? (
                <Text style={styles.muted}>
                  Add a wallet to record money in or out.
                </Text>
              ) : (
                <View style={styles.group}>
                  {finance.wallets.map((wallet, index) => (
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
                        styles.row,
                        index > 0 && styles.dividedRow,
                        pressed && styles.pressed,
                      ]}
                    >
                      <View style={styles.rowTop}>
                        <Text style={styles.rowTitle}>{wallet.name}</Text>
                        <Text style={styles.amount}>
                          {formatMinorToMoney(
                            wallet.balanceMinor,
                            wallet.currencyCode
                          )}
                        </Text>
                      </View>
                      <Text style={styles.muted}>
                        {wallet.currencyCode} ·{' '}
                        {
                          WALLET_TYPES.find(
                            (type) => type.id === wallet.accountType
                          )?.name
                        }
                        {wallet.isArchived ? ' · Archived' : ''}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>

            <View style={styles.section}>
              <View style={styles.sectionBar}>
                <Text accessibilityRole="header" style={styles.label}>
                  Categories
                </Text>
                <Action
                  styles={styles}
                  label="+ Add category"
                  onPress={() => router.push('/finance/categories/new')}
                />
              </View>
              {finance.categories.length === 0 ? (
                <Text style={styles.muted}>
                  Add income and expense categories.
                </Text>
              ) : (
                <View style={styles.group}>
                  {finance.categories.map((category, index) => (
                    <Pressable
                      key={category.id}
                      accessibilityRole="button"
                      accessibilityHint="Edit category"
                      onPress={() =>
                        router.push({
                          pathname: '/finance/categories/[categoryId]',
                          params: { categoryId: category.id },
                        })
                      }
                      style={({ pressed }) => [
                        styles.row,
                        index > 0 && styles.dividedRow,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.rowTitle}>{category.name}</Text>
                      <Text style={styles.muted}>
                        {ACTIVITY_LABEL[category.kind]}
                        {category.parentId
                          ? ` · ${finance.categories.find((item) => item.id === category.parentId)?.name ?? 'Parent category'}`
                          : ''}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>

            <View style={styles.section}>
              <Text accessibilityRole="header" style={styles.label}>
                Recent activity
              </Text>
              {finance.activity.length === 0 ? (
                <Text style={styles.muted}>No transactions yet.</Text>
              ) : (
                <View style={styles.group}>
                  {finance.activity.map((entry, index) => (
                    <View
                      key={entry.id}
                      style={[styles.row, index > 0 && styles.dividedRow]}
                    >
                      <View style={styles.rowTop}>
                        <Text style={styles.rowTitle}>
                          {entry.sourceKind === 'reversal'
                            ? `${ACTIVITY_LABEL[entry.kind]} reversal`
                            : ACTIVITY_LABEL[entry.kind]}
                        </Text>
                        <Text style={styles.amount}>
                          {formatMinorToMoney(
                            entry.amountMinor,
                            entry.currencyCode
                          )}
                        </Text>
                      </View>
                      <Text style={styles.muted}>
                        {entry.destinationWallet
                          ? `${entry.wallet} to ${entry.destinationWallet}`
                          : entry.wallet}
                        {entry.category ? ` · ${entry.category}` : ''}
                        {entry.envelope ? ` · ${entry.envelope}` : ''}
                        {' · '}
                        {localDateLabel(new Date(entry.occurredAt))}
                      </Text>
                      {entry.memo ? (
                        <Text style={styles.muted}>{entry.memo}</Text>
                      ) : null}
                      {entry.reversed ? (
                        <Text style={styles.muted}>Reversed</Text>
                      ) : null}
                      {!entry.reversed && entry.sourceKind !== 'reversal' ? (
                        <Action
                          styles={styles}
                          label="Reverse transaction"
                          disabled={finance.busy}
                          onPress={() =>
                            Alert.alert(
                              'Reverse this transaction?',
                              'This adds a reversal and keeps the original in your history.',
                              [
                                { text: 'Cancel', style: 'cancel' },
                                {
                                  text: 'Reverse',
                                  style: 'destructive',
                                  onPress: () => {
                                    void finance.reverse(entry.id);
                                  },
                                },
                              ]
                            )
                          }
                        />
                      ) : null}
                    </View>
                  ))}
                </View>
              )}
              {finance.hasMore ? (
                <Action
                  styles={styles}
                  label="Load more transactions"
                  disabled={finance.loading}
                  onPress={finance.loadMore}
                />
              ) : null}
            </View>
          </View>
        ) : null}
      </View>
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
    const parsedAmount = parseMoneyToMinor(draft.amount);
    const amountMinor = parsedAmount.ok ? parsedAmount.data : 0;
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
  const { palette, isDark, preferences } = usePreferences();
  const styles = getFinanceStyles(palette, preferences.largeText, isDark);
  const finance = useFinance(page);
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
        <View style={styles.footerBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add expense"
            disabled={finance.busy || !!finance.loadError}
            onPress={() => router.push('/finance/transactions/new')}
            style={({ pressed }) => [
              styles.ctaButton,
              pressed && styles.pressed,
              (finance.busy || !!finance.loadError) && styles.disabled,
            ]}
          >
            <Text style={styles.ctaButtonLabel}>Add expense</Text>
          </Pressable>
        </View>
      ) : null}
    </SafeAreaView>
  );
}
