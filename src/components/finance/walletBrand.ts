import type { AccountType, CategoryKind } from '../../logic/finance/financeTypes';
import type { FinancePage } from '../../logic/finance/useFinance';

export const WALLET_PRESETS: {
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

export function walletBrandTheme(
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

export const WALLET_TYPES = [
  { id: 'cash', name: 'Cash' },
  { id: 'bank', name: 'Bank' },
  { id: 'ewallet', name: 'E-wallet' },
  { id: 'other', name: 'Other' },
] satisfies { id: AccountType; name: string }[];

export const CATEGORY_TYPES = [
  { id: 'income', name: 'Income' },
  { id: 'expense', name: 'Expense' },
] satisfies { id: CategoryKind; name: string }[];

export const TRANSACTION_TYPES = [
  { id: 'expense', name: 'Expense' },
  { id: 'income', name: 'Income' },
  { id: 'transfer', name: 'Transfer' },
] as const;

export const TITLE: Record<FinancePage, string> = {
  overview: 'Budget',
  wallet: 'New wallet',
  category: 'New category',
  transaction: 'Add expense',
  walletEdit: 'Edit wallet',
  categoryEdit: 'Edit category',
};

export const ACTIVITY_LABEL = {
  income: 'Income',
  expense: 'Expense',
  transfer: 'Transfer',
  adjustment: 'Adjustment',
};
