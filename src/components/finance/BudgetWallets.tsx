import { useState } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { AppIcon } from '../AppIcon';
import { NewWalletSheet } from '../NewWalletSheet';
import { WalletBrandIcon } from '../walletBrandIcons';
import { usePreferences } from '../../context/PreferencesContext';
import { scaleFontSize } from '../../styles/theme';
import { createAccount } from '../../logic/finance/financeCatalog';
import { type AccountType } from '../../logic/finance/financeTypes';
import { DEFAULT_CURRENCY_CODE, parseMoneyInputToMinor } from '../../logic/finance/moneyMath';
import { type Styles, type Finance, WALLET_TYPES, Action } from './FinanceControls';

export function BudgetWallets({
  styles,
  finance,
  currencyCode,
  displayMoney,
}: {
  styles: Styles;
  finance: Finance;
  currencyCode: string;
  displayMoney: (minor: number, code: string) => string;
}) {
  const { palette, preferences } = usePreferences();
  const { width, fontScale } = useWindowDimensions();
  const stackAmounts = width < 350 || fontScale > 1.25 || preferences.largeText;
  const size = (value: number) => scaleFontSize(value, preferences.largeText);
  const [newWalletOpen, setNewWalletOpen] = useState(false);
  const [wName, setWName] = useState('');
  const [wType, setWType] = useState<AccountType>('cash');
  const [wCurrency, setWCurrency] = useState(DEFAULT_CURRENCY_CODE);
  const [wOpening, setWOpening] = useState('');
  const [wError, setWError] = useState<string | null>(null);
  const [wSaving, setWSaving] = useState(false);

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

  return (
    <>
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionTitleCluster}>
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
              walletStyles.addButton,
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
              <AppIcon name="budget" size={22} color="#7525D8" />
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
          <View style={[walletStyles.list, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            {finance.wallets.map((wallet, index) => {
              const typeLabel = WALLET_TYPES.find(item => item.id === wallet.accountType)?.name ?? wallet.accountType;
              const details = [typeLabel, wallet.currencyCode, wallet.isArchived && 'Archived'].filter(Boolean).join(' · ');
              const balance = displayMoney(wallet.balanceMinor, wallet.currencyCode);
              const balanceStyle = [walletStyles.amount, { fontSize: size(15), color: palette.text }];
              return (
                <Pressable
                  key={wallet.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${wallet.name}, ${details}, ${balance}`}
                  accessibilityHint="Edit wallet"
                  onPress={() =>
                    router.push({
                      pathname: '/finance/accounts/[accountId]',
                      params: { accountId: wallet.id },
                    })
                  }
                  style={({ pressed }) => [
                    walletStyles.row,
                    index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: palette.border },
                    pressed && styles.pressed,
                  ]}
                >
                  <WalletBrandIcon name={wallet.name} type={wallet.accountType} size={38} />
                  <View style={walletStyles.details}>
                    <Text style={[walletStyles.name, { fontSize: size(15), color: palette.text }]}>
                      {wallet.name}
                    </Text>
                    <Text style={{ fontSize: size(12), color: palette.muted }}>{details}</Text>
                    {stackAmounts && <Text style={balanceStyle}>{balance}</Text>}
                  </View>
                  {!stackAmounts && (
                    <Text adjustsFontSizeToFit numberOfLines={1} style={[balanceStyle, walletStyles.inlineAmount]}>
                      {balance}
                    </Text>
                  )}
                  <AppIcon name="chevron-right" size={14} color={palette.muted} />
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      <NewWalletSheet
        visible={newWalletOpen}
        name={wName}
        type={wType}
        currency={wCurrency}
        opening={wOpening}
        error={wError}
        saving={wSaving}
        onChangeName={setWName}
        onChangeType={setWType}
        onChangeCurrency={setWCurrency}
        onChangeOpening={setWOpening}
        onClose={() => setNewWalletOpen(false)}
        onSave={() => void handleCreateWallet()}
      />
    </>
  );
}

const walletStyles = StyleSheet.create({
  list: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  row: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  details: { flex: 1, minWidth: 0, gap: 3 },
  name: { fontWeight: '700' },
  amount: { fontWeight: '700', fontVariant: ['tabular-nums'] },
  inlineAmount: { maxWidth: '40%', flexShrink: 1, textAlign: 'right' },
  addButton: { height: 'auto', minHeight: 44 },
});
