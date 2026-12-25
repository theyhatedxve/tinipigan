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
    text: `Your ${wallet.name} wallet currently has ${formatMinorToMoney(wallet.balanceMinor, wallet.currencyCode)} available.`,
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
    return { text: `No balance is available for "${match.item.name}" yet.`, mood: 'idle' };
  }
  const over = envelope.balanceMinor < 0;
  const note = over
    ? ' This envelope is over budget — try holding off on more spending here.'
    : ' Keep tracking purchases to stay within your limit!';
  return {
    text: `Your ${envelope.name} envelope has ${formatMinorToMoney(envelope.balanceMinor, envelope.currencyCode)} left.${note}`,
    mood: over ? 'warning' : 'idle',
  };
}

export async function queryCategorySpending(name: string): Promise<QueryReply> {
  const month = currentMonthKey();
  const result = await loadFinanceReport({ month, kind: 'expense', search: '' });
  if (!result.ok) return { text: result.error, mood: 'warning' };
  const rows = result.data.categories.filter((row) => normalizeText(row.categoryName) === normalizeText(name));
  if (!rows.length) {
    return { text: `You haven't recorded any spending under "${name}" for ${month} yet — nice restraint!`, mood: 'happy' };
  }
  const totals = rows.map((row) => formatMinorToMoney(row.totalMinor, row.currencyCode));
  return {
    text: `For ${month}, you've spent ${totals.join(' and ')} on ${rows[0].categoryName}. Ask "spending tips" if you'd like ideas to trim it down!`,
    mood: 'idle',
  };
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
  const pct = goal.targetMinor > 0 ? Math.min(100, Math.round((goal.savedMinor / goal.targetMinor) * 100)) : 0;
  return {
    text: `You're ${pct}% of the way to "${goal.name}"! You've saved ${saved} out of ${target}, with ${remaining} left to go.`,
    mood: pct >= 100 ? 'happy' : 'idle',
  };
}
