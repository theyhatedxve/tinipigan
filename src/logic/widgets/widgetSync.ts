import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';

import { loadDashboardOverview } from '../dashboard/dashboardOverview';
import { getActiveDatabase } from '../database/connection';
import { formatMinorToMoney } from '../finance/moneyMath';

const nativeWidgets = requireOptionalNativeModule<{
  updateSnapshot(snapshotJson: string): Promise<boolean>;
}>('TinipiganWidgets');

function formatClock(timestampMs: number): string {
  return new Date(timestampMs).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

// Pushes a privacy-safe summary snapshot to Android home-screen widgets when available.
export async function syncHomeWidgets(): Promise<void> {
  if (Platform.OS !== 'android' || !nativeWidgets) return;
  const db = getActiveDatabase();
  if (!db) return;

  try {
    const now = new Date();
    const nowMs = now.getTime();
    const overview = await loadDashboardOverview();
    const doses = await db.getAllAsync<{
      name: string;
      strength: string | null;
      dose: string | null;
      scheduledAt: number;
    }>(
      `SELECT m.display_name AS name, m.strength AS strength, s.dose_label AS dose, d.scheduled_at AS scheduledAt
       FROM dose_occurrences d
       JOIN medications m ON m.id = d.medication_id
       LEFT JOIN medication_schedules s ON s.id = d.schedule_id
       WHERE d.deleted_at IS NULL AND d.status IN ('pending', 'snoozed') AND d.scheduled_at >= ?
       ORDER BY d.scheduled_at ASC LIMIT 3;`,
      nowMs - 30 * 60_000
    );

    const nextDose = doses[0];
    const medRow = (idx: number) => {
      const item = doses[idx];
      if (!item) return '';
      const info = [item.name, item.strength].filter(Boolean).join(' ');
      return `${formatClock(item.scheduledAt)} · ${info}`;
    };

    const finance = overview.finance;
    const currency = finance?.currency ?? 'PHP';
    const incomeMinor = Math.max(0, finance?.income.week ?? 0);
    const expenseMinor = Math.max(0, finance?.expense.day ?? 0);
    const totalFlow = incomeMinor + expenseMinor;
    const incomeRatioPct =
      totalFlow > 0 ? Math.round((incomeMinor / totalFlow) * 100) : 50;
    const financeSummary =
      totalFlow === 0
        ? 'Tap to log'
        : incomeMinor >= expenseMinor
          ? `${incomeRatioPct}% inflow`
          : 'Watch spend';
    const incomeText = finance ? formatMinorToMoney(finance.income.week, currency) : '₱0.00';
    const expenseText = finance ? formatMinorToMoney(finance.expense.day, currency) : '₱0.00';

    const tasks = overview.upcomingTasks;
    const taskRow = (idx: number) =>
      tasks[idx] ? `${tasks[idx].title} · ${tasks[idx].dueDateLabel}` : '';

    const agenda = [
      nextDose ? `Medicine: ${nextDose.name} at ${formatClock(nextDose.scheduledAt)}` : '',
      tasks[0] ? `Task: ${tasks[0].title} (${tasks[0].dueDateLabel})` : '',
      finance ? `Today spent: ${expenseText}` : '',
    ].filter(Boolean);

    const snapshot = {
      medicine: {
        dueCount: doses.length,
        nextName: nextDose ? [nextDose.name, nextDose.strength].filter(Boolean).join(' ') : 'No doses due',
        nextDose: nextDose?.dose || (nextDose ? 'Scheduled dose' : 'All caught up'),
        nextTime: nextDose ? formatClock(nextDose.scheduledAt) : 'Open app',
        badge: doses.length > 0 ? `${doses.length} due` : 'Caught up',
        row1: medRow(0) || 'No upcoming doses',
        row2: medRow(1) || 'Tap to manage medicines',
      },
      finance: {
        currency,
        income: incomeText,
        expense: expenseText,
        incomeRatioPct,
        summary: financeSummary,
      },
      tasks: {
        openCount: tasks.length,
        badge: `${tasks.length} open`,
        row1: taskRow(0) || 'All caught up',
        row2: taskRow(1) || 'Tap to add a task',
      },
      calendar: {
        count: agenda.length,
        dayNum: String(now.getDate()),
        weekday: now.toLocaleDateString('en-US', { weekday: 'long' }),
        monthYear: now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        row1: agenda[0] || 'No items scheduled today',
        row2: agenda[1] || 'Open Tinipigan to view full calendar',
        row3: agenda[2] || 'Tasks · Finance · Medicine',
      },
    };

    await nativeWidgets.updateSnapshot(JSON.stringify(snapshot));
  } catch {
    // Non-fatal: widget sync must never block app unlock or dashboard load.
  }
}
