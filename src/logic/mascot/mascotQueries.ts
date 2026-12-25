// Detailed, friendly read-only status queries for wallets, tasks, medicine, and budgets.

import { loadBudget } from '../finance/budgetRepository';
import { listAccountBalances } from '../finance/financeCatalog';
import { DEFAULT_CURRENCY_CODE, formatMinorToMoney } from '../finance/moneyMath';
import { getLowBalanceThreshold } from '../finance/muniFinanceMessages';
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

function formatTimeUntil(targetMs: number, nowMs: number): string {
  const diffMin = Math.max(0, Math.round((targetMs - nowMs) / 60_000));
  if (diffMin < 1) return 'right now';
  if (diffMin < 60) return `in ${diffMin} min`;
  const hrs = Math.floor(diffMin / 60);
  const mins = diffMin % 60;
  return mins > 0 ? `in ${hrs}h ${mins}m` : `in ${hrs}h`;
}

export async function queryWalletBalances(raw: string): Promise<QueryReply> {
  const res = await listAccountBalances(false);
  if (!res.ok) return { text: res.error, mood: 'warning' };
  if (res.data.length === 0) {
    return {
      text: "You don't have any active wallets set up yet. Open Budget and tap '+ Add wallet' to start tracking your balance!",
      mood: 'warning',
    };
  }

  const matched = findEntityInSentence(raw, res.data);
  if (matched) {
    const low = matched.balanceMinor <= getLowBalanceThreshold(matched.currencyCode);
    const note = low
      ? ' Heads up — this wallet is running low, so try sticking to essentials for now.'
      : ' Looking steady!';
    return {
      text: `Your ${matched.name} wallet currently has ${formatMinorToMoney(matched.balanceMinor, matched.currencyCode)}.${note}`,
      mood: low ? 'warning' : 'happy',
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
  const extra = res.data.length > 8 ? `\n• +${res.data.length - 8} more wallets` : '';
  const primary = totals.entries().next().value as [string, number] | undefined;
  const isLow = primary !== undefined && primary[1] <= getLowBalanceThreshold(primary[0]);
  const closing = isLow
    ? '\n\nHeads up — your available balance is running low. Try limiting non-essential spending until your next income!'
    : '\n\nYour wallets are in good shape. Let me know if you want to log an expense or check affordability!';
  return {
    text: `Here's your full balance breakdown (${totalText} across ${res.data.length} wallet${res.data.length === 1 ? '' : 's'}):\n${lines.join('\n')}${extra}${closing}`,
    mood: isLow ? 'warning' : 'happy',
  };
}

export async function queryOpenTasks(todayOnly: boolean): Promise<QueryReply> {
  const res = await listTasks();
  if (!res.ok) return { text: res.error, mood: 'warning' };

  const nowMs = Date.now();
  const start = new Date(nowMs);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const allOpen = res.data.filter((task) => task.status !== 'done');
  const open = todayOnly
    ? allOpen.filter((t) => t.dueAt !== null && t.dueAt >= start.getTime() && t.dueAt < end.getTime())
    : allOpen;

  if (open.length === 0) {
    if (todayOnly && allOpen.length > 0) {
      return {
        text: `You have no tasks due today! You do have ${allOpen.length} other open task${allOpen.length === 1 ? '' : 's'} in your list — ask "show all tasks" if you'd like to review them.`,
        mood: 'happy',
      };
    }
    return {
      text: todayOnly
        ? 'All clear! You have no pending tasks due today. Enjoy your free time or tell me "Remind me to..." to add one!'
        : "You're all caught up — no pending tasks right now! Tell me \"Remind me to...\" anytime you want to schedule one.",
      mood: 'happy',
    };
  }

  const overdueCount = open.filter((t) => t.dueAt !== null && t.dueAt < nowMs).length;
  const lines = open.slice(0, 6).map((t) => {
    const overdueTag = t.dueAt !== null && t.dueAt < nowMs ? ' · overdue' : '';
    const due = t.dueAt ? ` — due ${formatShortDue(t.dueAt)}${overdueTag}` : '';
    const sub = t.checklistTotal > 0 ? ` (${t.checklistDone}/${t.checklistTotal} steps)` : '';
    return `• ${t.title}${due}${sub}`;
  });
  const extra = open.length > 6 ? `\n• +${open.length - 6} more in Tasks` : '';
  const heading = todayOnly
    ? `You have ${open.length} task${open.length === 1 ? '' : 's'} due today:`
    : `You have ${open.length} pending task${open.length === 1 ? '' : 's'}${overdueCount > 0 ? ` (${overdueCount} overdue)` : ''}:`;
  const footer =
    overdueCount > 0
      ? '\n\nTry knocking out the overdue ones first — you got this!'
      : '\n\nTap Tasks anytime to check them off or update due times.';

  return {
    text: `${heading}\n${lines.join('\n')}${extra}${footer}`,
    mood: overdueCount > 0 ? 'warning' : 'idle',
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
    return {
      text: "You don't have any medicine doses scheduled for today. Open Medicine if you want to add a schedule.",
      mood: 'idle',
    };
  }

  const taken = res.data.filter((d) => d.status === 'taken');
  const missed = res.data.filter((d) => d.status === 'missed');
  const remaining = res.data.filter((d) => d.status === 'scheduled');
  const doseTime = (ts: number) =>
    new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  const formatLine = (d: (typeof res.data)[number]) => {
    const ts = d.status === 'scheduled' ? d.snoozeUntil ?? d.scheduledAt : d.scheduledAt;
    const doseInfo = d.doseLabel ? ` (${d.doseLabel})` : '';
    return `• ${d.medicationName}${doseInfo} — ${doseTime(ts)} · ${d.status}`;
  };

  const statsSummary = `${taken.length} taken, ${remaining.length} upcoming${missed.length > 0 ? `, ${missed.length} missed` : ''}`;

  if (nextOnly) {
    const upcoming = remaining
      .map((dose) => ({ dose, time: dose.snoozeUntil ?? dose.scheduledAt }))
      .filter(({ time }) => time >= now)
      .sort((a, b) => a.time - b.time);
    const next = upcoming[0];

    if (next) {
      const doseInfo = next.dose.doseLabel ? ` (${next.dose.doseLabel})` : '';
      const when = formatTimeUntil(next.time, now);
      return {
        text: `Your next dose is ${next.dose.medicationName}${doseInfo} at ${doseTime(next.time)} (${when}).\n\nToday's progress: ${statsSummary}.`,
        mood: 'idle',
      };
    }

    const lines = res.data.slice(0, 6).map(formatLine);
    const closing =
      missed.length > 0
        ? '\n\nOpen Medicine if you took any of the missed doses earlier and want to log them.'
        : '\n\nGreat job staying on top of your schedule today!';
    return {
      text: `You have no more doses left to take for the rest of today (${statsSummary}).\n\nToday's schedule:\n${lines.join('\n')}${closing}`,
      mood: missed.length > 0 ? 'warning' : 'happy',
    };
  }

  const lines = res.data.slice(0, 6).map(formatLine);
  const more = res.data.length > 6 ? `\n• +${res.data.length - 6} more in Medicine` : '';
  const header =
    remaining.length > 0
      ? `Here's your medicine schedule for today (${statsSummary}):`
      : `All scheduled doses for today are finished (${statsSummary}):`;
  const closing =
    missed.length > 0
      ? '\n\nSome earlier doses were marked missed — open Medicine to review or update them.'
      : remaining.length > 0
        ? '\n\nAsk "What is my next dose?" anytime to check what is coming up next.'
        : '\n\nAwesome work keeping up with your meds today!';

  return {
    text: `${header}\n${lines.join('\n')}${more}${closing}`,
    mood: missed.length > 0 ? 'warning' : remaining.length === 0 ? 'happy' : 'idle',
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
    return {
      text: "You haven't opened a budget for this month yet. Head to Budget to set up your envelopes and start allocating!",
      mood: 'warning',
    };
  }

  const available = formatMinorToMoney(res.data.availableMinor, currencyCode);
  const overspent = res.data.envelopes.filter((e) => e.remainingMinor < 0);
  const envLines = res.data.envelopes.slice(0, 6).map((e) => {
    const tag = e.remainingMinor < 0 ? ' (over budget)' : ' left';
    return `• ${e.name}: ${formatMinorToMoney(e.remainingMinor, currencyCode)}${tag}`;
  });
  const extra =
    res.data.envelopes.length > 6
      ? `\n• +${res.data.envelopes.length - 6} more envelopes`
      : '';
  const body = envLines.length > 0 ? `\n\nEnvelopes:\n${envLines.join('\n')}${extra}` : '';
  const closing =
    overspent.length > 0
      ? `\n\nHeads up: ${overspent.length} envelope${overspent.length === 1 ? ' is' : 's are'} over budget. Try pausing non-essential spending in those categories.`
      : '\n\nEverything is staying within budget so far — keep it up!';
  return {
    text: `Here's your ${res.data.selection.month} budget overview:\nAvailable to allocate: ${available}${body}${closing}`,
    mood: overspent.length > 0 ? 'warning' : 'happy',
  };
}
