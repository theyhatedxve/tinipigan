import { loadLiteralEnvelopes } from '../finance/cashflowRepository';
import { listEnvelopes } from '../finance/envelopeRepository';
import { listAccountBalances } from '../finance/financeCatalog';
import { loadFinanceReport } from '../finance/financeReports';
import { listSavingsGoals } from '../finance/goalsRepository';
import { formatMinorToMoney } from '../finance/moneyMath';
import { normalizeText } from './mascotMatch';
import { currentMonthKey, type QueryReply } from './mascotQueries';

function findByName<T extends { name: string; currencyCode: string }>(
  items: readonly T[],
  name: string,
  label: string
): { item: T } | QueryReply {
  const matches = items.filter((item) => normalizeText(item.name) === normalizeText(name));
  if (matches.length === 1) return { item: matches[0] };
  const text = matches.length === 0
    ? `I couldn't find a ${label} named "${name}". Check the name in Budget.`
    : `More than one ${label} matches "${name}" (${matches.map((item) => item.currencyCode).join(', ')}). Open Budget to see each one.`;
  return { text, mood: 'warning' };
}

export async function queryNamedWallet(name: string): Promise<QueryReply> {
  const result = await listAccountBalances(false);
  if (!result.ok) return { text: result.error, mood: 'warning' };
  const match = findByName(result.data, name, 'wallet');
  if (!('item' in match)) return match;
  const wallet = match.item;
  return {
    text: `${wallet.name} balance: ${formatMinorToMoney(wallet.balanceMinor, wallet.currencyCode)}.`,
    mood: 'idle',
  };
}

export async function queryEnvelopeBalance(name: string): Promise<QueryReply> {
  const result = await listEnvelopes();
  if (!result.ok) return { text: result.error, mood: 'warning' };
  const match = findByName(result.data, name, 'envelope');
  if (!('item' in match)) return match;

  const snapshot = await loadLiteralEnvelopes(match.item.currencyCode);
  if (!snapshot.ok) return { text: snapshot.error, mood: 'warning' };
  const envelope = snapshot.data.envelopes.find((item) => item.id === match.item.id);
  if (!envelope) {
    return { text: `No balance is available for "${match.item.name}".`, mood: 'idle' };
  }
  return {
    text: `${envelope.name} envelope: ${formatMinorToMoney(envelope.balanceMinor, envelope.currencyCode)} left.`,
    mood: 'idle',
  };
}

export async function queryCategorySpending(name: string): Promise<QueryReply> {
  const month = currentMonthKey();
  const result = await loadFinanceReport({ month, kind: 'expense', search: '' });
  if (!result.ok) return { text: result.error, mood: 'warning' };
  const rows = result.data.categories.filter((row) => normalizeText(row.categoryName) === normalizeText(name));
  if (!rows.length) {
    return { text: `No recorded spending under "${name}" in ${month}.`, mood: 'idle' };
  }
  const totals = rows.map((row) => formatMinorToMoney(row.totalMinor, row.currencyCode));
  return { text: `${rows[0].categoryName} spending (${month}): ${totals.join(' and ')}.`, mood: 'idle' };
}

export async function queryGoalProgress(name: string): Promise<QueryReply> {
  const result = await listSavingsGoals();
  if (!result.ok) return { text: result.error, mood: 'warning' };
  const match = findByName(result.data, name, 'savings goal');
  if (!('item' in match)) return match;
  const goal = match.item;
  const saved = formatMinorToMoney(goal.savedMinor, goal.currencyCode);
  const target = formatMinorToMoney(goal.targetMinor, goal.currencyCode);
  const remaining = formatMinorToMoney(goal.remainingMinor, goal.currencyCode);
  return {
    text: `${goal.name}: ${saved} saved of ${target}. ${remaining} left to save.`,
    mood: 'idle',
  };
}
