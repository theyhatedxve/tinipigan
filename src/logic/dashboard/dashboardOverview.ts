import { getActiveDatabase } from '../database/connection';
import { DEFAULT_CURRENCY_CODE } from '../finance/moneyMath';
import { listVaultItems } from '../vault/vaultRepository';

export type IncomeMonthPoint = {
  key: string;
  label: string;
  amountMinor: number;
};

export type DashboardCredentialPreview = {
  id: string;
  title: string;
  typeLabel: string;
};

export type DashboardUpcomingTask = {
  id: string;
  title: string;
  dueAt: number | null;
  dueDateLabel: string;
  urgency: 'overdue' | 'soon' | 'normal';
};

export type DashboardOverviewData = {
  overdueTaskCount: number;
  finance: DashboardFinance | null;
  recentCredentials: DashboardCredentialPreview[];
  upcomingTasks: DashboardUpcomingTask[];
  lastBackupAt: number | null;
  hasRecoveryCode: boolean;
};

const TYPE_LABELS: Record<string, string> = {
  login: 'Login · Hidden',
  secure_note: 'Secure note · Hidden',
  card: 'Card · Hidden',
  other: 'Private record · Hidden',
};

type PeriodTotals = { day: number; week: number; month: number };

export type DashboardFinance = {
  currency: string;
  income: PeriodTotals;
  weeklyIncome: number[];
  expense: PeriodTotals;
  hasExpenseToday: boolean;
};

type FlowRow = PeriodTotals & {
  kind: 'income' | 'expense';
  currency: string;
  todayCount: number;
};

type DailyIncomeRow = { weekday: number; currency: string; amountMinor: number };

function summarizeFlows(rows: FlowRow[], dailyIncome: DailyIncomeRow[]): DashboardFinance {
  const currency = rows[0]?.currency ?? DEFAULT_CURRENCY_CODE;
  function totals(kind: FlowRow['kind']) {
    const row = rows.find(item => item.currency === currency && item.kind === kind);
    return { day: row?.day ?? 0, week: row?.week ?? 0, month: row?.month ?? 0 };
  }
  return {
    currency,
    income: totals('income'),
    weeklyIncome: Array.from({ length: 7 }, (_, weekday) =>
      dailyIncome.find(row => row.currency === currency && row.weekday === weekday)?.amountMinor ?? 0
    ),
    expense: totals('expense'),
    hasExpenseToday: rows.some(item => item.kind === 'expense' && item.todayCount > 0),
  };
}

export const EMPTY_DASHBOARD_OVERVIEW: DashboardOverviewData = {
  overdueTaskCount: 0,
  finance: null,
  recentCredentials: [],
  upcomingTasks: [],
  lastBackupAt: null,
  hasRecoveryCode: false,
};

function formatIsoDate(timestampMs: number): string {
  const d = new Date(timestampMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export async function loadDashboardOverview(): Promise<DashboardOverviewData> {
  const db = getActiveDatabase();
  const now = new Date();
  const nowMs = now.getTime();
  if (!db) return EMPTY_DASHBOARD_OVERVIEW;

  try {
    const year = now.getFullYear();
    const month = now.getMonth();
    const day = now.getDate();
    const monday = day - (now.getDay() + 6) % 7;
    const startDay = new Date(year, month, day).getTime();
    const endDay = new Date(year, month, day + 1).getTime();
    const startWeek = new Date(year, month, monday).getTime();
    const endWeek = new Date(year, month, monday + 7).getTime();
    const weekDays = Array.from({ length: 8 }, (_, offset) =>
      new Date(year, month, monday + offset).getTime()
    );
    const startMonth = new Date(year, month, 1).getTime();
    const endMonth = new Date(year, month + 1, 1).getTime();
    const soonThresholdMs = nowMs + 3 * 24 * 60 * 60 * 1000;

    const [
      overdueRow,
      upcomingRows,
      flowRows,
      dailyIncome,
      vaultRes,
    ] = await Promise.all([
      db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) AS count
         FROM tasks
         WHERE deleted_at IS NULL
           AND status IN ('open', 'in_progress')
           AND due_at IS NOT NULL
           AND due_at < ?;`,
        nowMs
      ),
      db.getAllAsync<{ id: string; title: string; dueAt: number | null }>(
        `SELECT id, title, due_at AS dueAt
         FROM tasks
         WHERE deleted_at IS NULL
           AND status IN ('open', 'in_progress')
         ORDER BY due_at IS NULL, due_at ASC, created_at DESC
         LIMIT 4;`
      ),
      db.getAllAsync<FlowRow>(
        `WITH flows AS (
           SELECT transaction_type AS kind, currency_code AS currency, occurred_at,
                  CASE WHEN source_kind = 'reversal' THEN -amount_minor ELSE amount_minor END AS amount
           FROM financial_transactions
           WHERE deleted_at IS NULL AND status = 'posted'
             AND transaction_type IN ('income', 'expense')
             AND occurred_at >= ? AND occurred_at < ?
         )
         SELECT kind, currency,
                SUM(CASE WHEN occurred_at >= ? AND occurred_at < ? THEN amount ELSE 0 END) AS day,
                SUM(CASE WHEN occurred_at >= ? AND occurred_at < ? THEN amount ELSE 0 END) AS week,
                SUM(CASE WHEN occurred_at >= ? AND occurred_at < ? THEN amount ELSE 0 END) AS month,
                COUNT(CASE WHEN occurred_at >= ? AND occurred_at < ? THEN 1 END) AS todayCount
         FROM flows GROUP BY currency, kind ORDER BY MAX(occurred_at) DESC, currency;`,
        Math.min(startWeek, startMonth), Math.max(endWeek, endMonth),
        startDay, endDay, startWeek, endWeek, startMonth, endMonth, startDay, endDay
      ),
      db.getAllAsync<DailyIncomeRow>(
        `WITH days(weekday, start_at, end_at) AS (
           VALUES (0, ?, ?), (1, ?, ?), (2, ?, ?), (3, ?, ?),
                  (4, ?, ?), (5, ?, ?), (6, ?, ?)
         )
         SELECT days.weekday, t.currency_code AS currency,
                SUM(CASE WHEN t.source_kind = 'reversal' THEN -t.amount_minor
                         ELSE t.amount_minor END) AS amountMinor
         FROM days
         JOIN financial_transactions t ON t.occurred_at >= days.start_at
                                       AND t.occurred_at < days.end_at
         WHERE t.deleted_at IS NULL AND t.status = 'posted'
           AND t.transaction_type = 'income'
         GROUP BY days.weekday, t.currency_code;`,
        ...weekDays.slice(0, -1).flatMap((start, index) => [start, weekDays[index + 1]])
      ),
      listVaultItems(),
    ]);

    const recentCredentials: DashboardCredentialPreview[] = vaultRes.ok
      ? vaultRes.data.slice(0, 3).map((item) => ({
          id: item.id,
          title: item.title,
          typeLabel: TYPE_LABELS[item.itemType] ?? 'Protected record',
        }))
      : [];

    const upcomingTasks: DashboardUpcomingTask[] = upcomingRows.map((task) => {
      let urgency: 'overdue' | 'soon' | 'normal' = 'normal';
      if (task.dueAt !== null) {
        if (task.dueAt < nowMs) urgency = 'overdue';
        else if (task.dueAt <= soonThresholdMs) urgency = 'soon';
      }
      return {
        id: task.id,
        title: task.title,
          dueAt: task.dueAt,
        dueDateLabel: task.dueAt !== null ? formatIsoDate(task.dueAt) : 'No date',
        urgency,
      };
    });

    const [lastBackupRow, recoveryRow] = await Promise.all([
      db.getFirstAsync<{ ts: number | null }>(
        `SELECT MAX(COALESCE(completed_at, created_at)) AS ts
         FROM backup_history
         WHERE result = 'succeeded' AND deleted_at IS NULL;`
      ),
      db.getFirstAsync<{ key: string }>(
        `SELECT key FROM app_settings WHERE key = 'recovery_code_hash_v1' LIMIT 1;`
      ),
    ]);

    return {
      overdueTaskCount: Number(overdueRow?.count) || 0,
      finance: summarizeFlows(flowRows, dailyIncome),
      recentCredentials,
      upcomingTasks,
      lastBackupAt: lastBackupRow?.ts ?? null,
      hasRecoveryCode: Boolean(recoveryRow),
    };
  } catch {
    return EMPTY_DASHBOARD_OVERVIEW;
  }
}
