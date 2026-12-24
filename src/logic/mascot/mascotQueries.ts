// Concise read-only status queries for wallets, tasks, medicine, and budgets.

import { loadBudget } from '../finance/budgetRepository';
import { listAccountBalances } from '../finance/financeCatalog';
import { DEFAULT_CURRENCY_CODE, formatMinorToMoney } from '../finance/moneyMath';
import {
  listTodayDoseOccurrences,
  reconcileMissedDoses,
  syncUpcomingDoseOccurrences,
} from '../medicine/doseRepository';
import { listTasks } from '../tasks/taskRepository';
import { findEntityInSentence, formatShortDue } from './mascotMatch';
import type { MascotMood } from './mascotTypes';

export type QueryReply = { text: string; mood: MascotMood };

export function currentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export async function queryWalletBalances(raw: string): Promise<QueryReply> {
  const res = await listAccountBalances(false);
  if (!res.ok) return { text: res.error, mood: 'warning' };
  if (res.data.length === 0) {
    return { text: 'No active wallets yet.', mood: 'warning' };
  }

  const matched = findEntityInSentence(raw, res.data);
  if (matched) {
    return {
      text: `${matched.name}: ${formatMinorToMoney(matched.balanceMinor, matched.currencyCode)}`,
      mood: 'idle',
    };
  }

  const totals = new Map<string, number>();
  for (const w of res.data) {
    totals.set(w.currencyCode, (totals.get(w.currencyCode) ?? 0) + w.balanceMinor);
  }
  const totalText = Array.from(totals.entries())
    .map(([code, minor]) => formatMinorToMoney(minor, code))
    .join(' + ');
  const lines = res.data.slice(0, 8).map(
    (w) => `• ${w.name}: ${formatMinorToMoney(w.balanceMinor, w.currencyCode)}`
  );
  const extra = res.data.length > 8 ? `\n• +${res.data.length - 8} more` : '';
  return {
    text: `Total Balance: ${totalText}\n${lines.join('\n')}${extra}`,
    mood: 'idle',
  };
}

export async function queryOpenTasks(todayOnly: boolean): Promise<QueryReply> {
  const res = await listTasks();
  if (!res.ok) return { text: res.error, mood: 'warning' };

  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  const open = res.data.filter((task) =>
    task.status !== 'done' && (!todayOnly ||
      (task.dueAt !== null && task.dueAt >= start.getTime() && task.dueAt < end.getTime()))
  );
  if (open.length === 0) {
    return { text: todayOnly ? 'No pending tasks due today.' : 'No pending tasks.', mood: 'happy' };
  }

  const lines = open.slice(0, 6).map((t) => {
    const due = t.dueAt ? ` (${formatShortDue(t.dueAt)})` : '';
    return `• ${t.title}${due}`;
  });
  const extra = open.length > 6 ? `\n• +${open.length - 6} more` : '';
  return {
    text: `${todayOnly ? 'Tasks due today' : 'Pending tasks'} (${open.length}):\n${lines.join('\n')}${extra}`,
    mood: 'idle',
  };
}

export async function queryTodayMeds(nextOnly: boolean): Promise<QueryReply> {
  const now = Date.now();
  const sync = await syncUpcomingDoseOccurrences(now);
  if (!sync.ok) return { text: sync.error, mood: 'warning' };
  const reconciled = await reconcileMissedDoses(now);
  if (!reconciled.ok) return { text: reconciled.error, mood: 'warning' };
  const res = await listTodayDoseOccurrences(now);
  if (!res.ok) return { text: res.error, mood: 'warning' };
  if (res.data.length === 0) {
    return { text: 'No medicine doses scheduled today.', mood: 'idle' };
  }

  const remaining = res.data.filter((d) => d.status === 'scheduled');
  const doseTime = (timestamp: number) => new Date(timestamp).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
  if (nextOnly) {
    const next = remaining
      .map((dose) => ({ dose, time: dose.snoozeUntil ?? dose.scheduledAt }))
      .filter(({ time }) => time >= now)
      .sort((a, b) => a.time - b.time)[0];
    return {
      text: next
        ? `Next scheduled dose today: ${next.dose.medicationName}, ${next.dose.doseLabel}, at ${doseTime(next.time)}.`
        : 'No upcoming medicine doses scheduled for the rest of today. Open Medicine to review earlier doses.',
      mood: 'idle',
    };
  }
  const lines = res.data.slice(0, 6).map((d) => {
    const time = doseTime(d.status === 'scheduled' ? d.snoozeUntil ?? d.scheduledAt : d.scheduledAt);
    return `• ${d.medicationName} (${time}) — ${d.status}`;
  });
  const header =
    remaining.length === 0
      ? 'No doses are still scheduled today.'
      : `Today's Medicine (${remaining.length} left):`;
  return {
    text: `${header}\n${lines.join('\n')}${res.data.length > 6 ? '\nOpen Medicine to see the full list.' : ''}`,
    mood: remaining.length === 0 ? 'happy' : 'idle',
  };
}

export async function queryBudgetStatus(): Promise<QueryReply> {
  const walletsRes = await listAccountBalances(false);
  const currencyCode =
    walletsRes.ok && walletsRes.data[0]
      ? walletsRes.data[0].currencyCode
      : DEFAULT_CURRENCY_CODE;
  const res = await loadBudget(currentMonthKey(), currencyCode);
  if (!res.ok) return { text: res.error, mood: 'warning' };
  if (!res.data.period) {
    return { text: 'No open budget for this month yet.', mood: 'warning' };
  }

  const available = formatMinorToMoney(res.data.availableMinor, currencyCode);
  const envLines = res.data.envelopes.slice(0, 6).map(
    (e) =>
      `• ${e.name}: ${formatMinorToMoney(e.remainingMinor, currencyCode)} left`
  );
  const extra =
    res.data.envelopes.length > 6
      ? `\n• +${res.data.envelopes.length - 6} more`
      : '';
  const body = envLines.length > 0 ? `\n${envLines.join('\n')}${extra}` : '';
  return {
    text: `Budget (${res.data.selection.month})\nAvailable to allocate: ${available}${body}`,
    mood: 'idle',
  };
}
