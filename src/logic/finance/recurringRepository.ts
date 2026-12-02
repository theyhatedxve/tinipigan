import type { SQLiteDatabase } from 'expo-sqlite';

import { runSessionWrite } from '../auth/authService';
import { getActiveDatabase } from '../database/connection';
import { createRecordId } from '../utils/id';
import { fail, ok, type ActionResult } from '../utils/result';
import {
  buildExpensePostingPlan,
  checkEnvelopeOverspend,
  computeEnvelopeAvailableMinor,
} from './ledgerRules';
import { isValidMinorInt } from './moneyMath';
import {
  advanceDueDate,
  endOfLocalTodayMs,
  formatDueDate,
  MAX_MATERIALIZE_OCCURRENCES_PER_SYNC,
  type RecurringCadence,
} from './recurringRules';
import { matchesOverspendWarning, type OverspendWarning } from './transactionRepository';

export type RecurringRuleView = {
  id: string;
  name: string;
  accountId: string;
  walletName: string;
  categoryId: string | null;
  categoryName: string | null;
  envelopeId: string | null;
  envelopeName: string | null;
  amountMinor: number;
  currencyCode: string;
  cadence: RecurringCadence;
  nextDueAt: number | null;
  isActive: 0 | 1;
};

export type PendingOccurrenceView = {
  id: string;
  ruleId: string;
  ruleName: string;
  walletName: string;
  categoryName: string | null;
  envelopeName: string | null;
  amountMinor: number;
  currencyCode: string;
  dueAt: number;
};

export type ApproveOccurrenceOutcome =
  | { status: 'approved'; transactionId: string }
  | { status: 'overspend_confirmation_required'; warning: OverspendWarning };

export type CreateRecurringRuleInput = {
  name: string;
  accountId: string;
  categoryId: string;
  envelopeId?: string;
  amountMinor: number;
  cadence: RecurringCadence;
  firstDueAt: number;
};

function parseCadence(rule: string): RecurringCadence {
  return rule === 'weekly' ? 'weekly' : 'monthly';
}

export async function createRecurringRule(
  input: CreateRecurringRuleInput
): Promise<ActionResult<string>> {
  const name = input.name.trim();
  if (!name || name.length > 120) {
    return fail('Enter a recurring bill name of 1 to 120 characters.');
  }

  if (!isValidMinorInt(input.amountMinor) || input.amountMinor <= 0) {
    return fail('Enter an amount greater than zero.');
  }

  if (!Number.isSafeInteger(input.firstDueAt) || input.firstDueAt < 0) {
    return fail('Enter a valid first due date.');
  }

  const envelopeId = input.envelopeId?.trim() || null;

  return runSessionWrite(async (db) => {
    const wallet = await db.getFirstAsync<{ currencyCode: string }>(
      `SELECT currency_code AS currencyCode
       FROM financial_accounts
       WHERE id = ? AND is_archived = 0 AND deleted_at IS NULL;`,
      input.accountId
    );
    if (!wallet) return fail('Choose an active wallet.');

    const category = await db.getFirstAsync<{ id: string }>(
      `SELECT id
       FROM financial_categories
       WHERE id = ? AND kind = 'expense' AND deleted_at IS NULL;`,
      input.categoryId
    );
    if (!category) return fail('Choose an expense category.');

    if (envelopeId) {
      const envelope = await db.getFirstAsync<{ currencyCode: string }>(
        `SELECT currency_code AS currencyCode
         FROM budget_envelopes
         WHERE id = ? AND is_archived = 0 AND deleted_at IS NULL;`,
        envelopeId
      );
      if (!envelope) return fail('Choose an active budget envelope.');
      if (envelope.currencyCode !== wallet.currencyCode) {
        return fail(
          `Envelope currency (${envelope.currencyCode}) must match ${wallet.currencyCode}.`
        );
      }
    }

    const id = createRecordId();
    const now = Date.now();
    const timezone =
      Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

    await db.runAsync(
      `INSERT INTO recurring_rules (
         id, created_at, updated_at, name, account_id, category_id,
         envelope_id, transaction_type, amount_minor, currency_code,
         schedule_rule, timezone, next_due_at, is_active, approval_required
       ) VALUES (?, ?, ?, ?, ?, ?, ?, 'expense', ?, ?, ?, ?, ?, 1, 1);`,
      id,
      now,
      now,
      name,
      input.accountId,
      input.categoryId,
      envelopeId,
      input.amountMinor,
      wallet.currencyCode,
      input.cadence,
      timezone,
      input.firstDueAt
    );

    return ok(id);
  });
}

export async function toggleRecurringRuleActive(
  ruleId: string,
  isActive: boolean
): Promise<ActionResult<string>> {
  return runSessionWrite(async (db) => {
    const result = await db.runAsync(
      `UPDATE recurring_rules
       SET is_active = ?, updated_at = ?
       WHERE id = ? AND deleted_at IS NULL;`,
      isActive ? 1 : 0,
      Date.now(),
      ruleId
    );
    return result.changes === 1
      ? ok(ruleId)
      : fail('Recurring rule not found.');
  });
}

// Materializes due pending occurrences without posting any ledger entries.
export async function syncDueRecurringOccurrences(
  nowMs = Date.now()
): Promise<ActionResult<number>> {
  const cutoffMs = endOfLocalTodayMs(nowMs);

  return runSessionWrite(async (db) => {
    const dueRules = await db.getAllAsync<{
      id: string;
      scheduleRule: string;
      nextDueAt: number;
    }>(
      `SELECT id, schedule_rule AS scheduleRule, next_due_at AS nextDueAt
       FROM recurring_rules
       WHERE is_active = 1
         AND deleted_at IS NULL
         AND next_due_at IS NOT NULL
         AND next_due_at <= ?;`,
      cutoffMs
    );

    let createdCount = 0;

    for (const rule of dueRules) {
      const cadence = parseCadence(rule.scheduleRule);
      let cursor = rule.nextDueAt;
      let steps = 0;

      while (
        cursor <= cutoffMs &&
        steps < MAX_MATERIALIZE_OCCURRENCES_PER_SYNC
      ) {
        const now = Date.now();
        const insertResult = await db.runAsync(
          `INSERT OR IGNORE INTO recurring_occurrences (
             id, created_at, updated_at, recurring_rule_id, due_at, status
           ) VALUES (?, ?, ?, ?, ?, 'pending');`,
          createRecordId(),
          now,
          now,
          rule.id,
          cursor
        );

        if (insertResult.changes === 1) {
          createdCount += 1;
        }

        cursor = advanceDueDate(cursor, cadence);
        steps += 1;
      }

      await db.runAsync(
        `UPDATE recurring_rules
         SET next_due_at = ?, updated_at = ?
         WHERE id = ?;`,
        cursor,
        Date.now(),
        rule.id
      );
    }

    return ok(createdCount);
  });
}

export async function listRecurringData(): Promise<
  ActionResult<{
    rules: RecurringRuleView[];
    pending: PendingOccurrenceView[];
  }>
> {
  const db = getActiveDatabase();
  if (!db) return fail('Unlock Tinipigan first.');

  try {
    const [rules, pending] = await Promise.all([
      db.getAllAsync<RecurringRuleView>(`
        SELECT r.id, r.name, r.account_id AS accountId,
               a.name AS walletName, r.category_id AS categoryId,
               c.name AS categoryName, r.envelope_id AS envelopeId,
               e.name AS envelopeName, r.amount_minor AS amountMinor,
               r.currency_code AS currencyCode, r.schedule_rule AS cadence,
               r.next_due_at AS nextDueAt, r.is_active AS isActive
        FROM recurring_rules r
        JOIN financial_accounts a ON a.id = r.account_id
        LEFT JOIN financial_categories c ON c.id = r.category_id
        LEFT JOIN budget_envelopes e ON e.id = r.envelope_id
        WHERE r.deleted_at IS NULL
        ORDER BY r.is_active DESC, r.next_due_at ASC, r.name COLLATE NOCASE;
      `),
      db.getAllAsync<PendingOccurrenceView>(`
        SELECT o.id, o.recurring_rule_id AS ruleId, r.name AS ruleName,
               a.name AS walletName, c.name AS categoryName,
               e.name AS envelopeName, r.amount_minor AS amountMinor,
               r.currency_code AS currencyCode, o.due_at AS dueAt
        FROM recurring_occurrences o
        JOIN recurring_rules r ON r.id = o.recurring_rule_id
        JOIN financial_accounts a ON a.id = r.account_id
        LEFT JOIN financial_categories c ON c.id = r.category_id
        LEFT JOIN budget_envelopes e ON e.id = r.envelope_id
        WHERE o.status = 'pending'
          AND o.deleted_at IS NULL
          AND r.deleted_at IS NULL
        ORDER BY o.due_at ASC, o.id ASC;
      `),
    ]);

    return ok({ rules, pending });
  } catch {
    return fail('Could not load recurring bills.');
  }
}

export async function skipRecurringOccurrence(
  occurrenceId: string
): Promise<ActionResult<string>> {
  return runSessionWrite(async (db) => {
    const result = await db.runAsync(
      `UPDATE recurring_occurrences
       SET status = 'skipped', updated_at = ?
       WHERE id = ? AND status = 'pending' AND deleted_at IS NULL;`,
      Date.now(),
      occurrenceId
    );
    return result.changes === 1
      ? ok(occurrenceId)
      : fail('Pending occurrence not found or already resolved.');
  });
}

async function readEnvelopeBalance(
  db: SQLiteDatabase,
  envelopePeriodId: string
): Promise<ActionResult<number>> {
  const row = await db.getFirstAsync<{
    openingMinor: number;
    allocatedMinor: number;
    spentMinor: number;
  }>(
    `SELECT
       ep.opening_rollover_minor AS openingMinor,
       COALESCE((
         SELECT SUM(m.amount_minor)
         FROM envelope_movements m
         WHERE m.envelope_period_id = ep.id
       ), 0) AS allocatedMinor,
       COALESCE((
         SELECT SUM(s.amount_minor)
         FROM transaction_splits s
         JOIN financial_transactions t ON t.id = s.transaction_id
         WHERE s.envelope_period_id = ep.id
           AND t.transaction_type = 'expense'
           AND t.status = 'posted'
           AND t.deleted_at IS NULL
       ), 0) AS spentMinor
     FROM envelope_periods ep
     WHERE ep.id = ? AND ep.deleted_at IS NULL;`,
    envelopePeriodId
  );

  if (!row) return fail('Selected budget envelope period could not be found.');

  const balance = computeEnvelopeAvailableMinor(
    row.openingMinor,
    [row.allocatedMinor],
    [row.spentMinor]
  );
  return balance.ok ? ok(balance.data.availableMinor) : balance;
}

export async function approveRecurringOccurrence(
  occurrenceId: string,
  reviewedWarning?: OverspendWarning
): Promise<ActionResult<ApproveOccurrenceOutcome>> {
  return runSessionWrite<ApproveOccurrenceOutcome>(async (db) => {
    const occurrence = await db.getFirstAsync<{
      id: string;
      status: string;
      dueAt: number;
      postedTransactionId: string | null;
      ruleName: string;
      accountId: string;
      categoryId: string | null;
      envelopeId: string | null;
      amountMinor: number;
      currencyCode: string;
    }>(
      `SELECT o.id, o.status, o.due_at AS dueAt,
              o.posted_transaction_id AS postedTransactionId,
              r.name AS ruleName, r.account_id AS accountId,
              r.category_id AS categoryId, r.envelope_id AS envelopeId,
              r.amount_minor AS amountMinor, r.currency_code AS currencyCode
       FROM recurring_occurrences o
       JOIN recurring_rules r ON r.id = o.recurring_rule_id
       WHERE o.id = ? AND o.deleted_at IS NULL AND r.deleted_at IS NULL;`,
      occurrenceId
    );

    if (!occurrence) return fail('Recurring bill occurrence not found.');

    if (occurrence.status === 'approved' && occurrence.postedTransactionId) {
      return ok({
        status: 'approved',
        transactionId: occurrence.postedTransactionId,
      });
    }

    if (occurrence.status !== 'pending') {
      return fail('This recurring bill occurrence is no longer pending.');
    }

    const wallet = await db.getFirstAsync<{ currencyCode: string }>(
      `SELECT currency_code AS currencyCode
       FROM financial_accounts
       WHERE id = ? AND is_archived = 0 AND deleted_at IS NULL;`,
      occurrence.accountId
    );
    if (!wallet) {
      return fail('The wallet for this recurring bill is archived or missing.');
    }

    let envelopePeriodId: string | null = null;
    const envelopeAvailableByPeriodId: Record<string, number> = {};

    if (occurrence.envelopeId) {
      const envelope = await db.getFirstAsync<{
        id: string;
        name: string;
        currencyCode: string;
      }>(
        `SELECT id, name, currency_code AS currencyCode
         FROM budget_envelopes
         WHERE id = ? AND is_archived = 0 AND deleted_at IS NULL;`,
        occurrence.envelopeId
      );

      if (envelope && envelope.currencyCode === wallet.currencyCode) {
        const dueDate = formatDueDate(occurrence.dueAt);
        const period = await db.getFirstAsync<{ id: string }>(
          `SELECT id
           FROM budget_periods
           WHERE currency_code = ?
             AND status = 'open'
             AND deleted_at IS NULL
             AND start_date <= ?
             AND end_date >= ?
           LIMIT 1;`,
          wallet.currencyCode,
          dueDate,
          dueDate
        );

        if (!period) {
          return fail(
            'Create an open budget period for this bill date before approving.'
          );
        }

        const existingPeriod = await db.getFirstAsync<{ id: string }>(
          `SELECT id
           FROM envelope_periods
           WHERE envelope_id = ?
             AND budget_period_id = ?
             AND deleted_at IS NULL;`,
          envelope.id,
          period.id
        );

        let currentAvailableMinor = 0;
        if (existingPeriod) {
          const balance = await readEnvelopeBalance(db, existingPeriod.id);
          if (!balance.ok) return balance;
          currentAvailableMinor = balance.data;
        }

        const preview = checkEnvelopeOverspend(
          existingPeriod?.id ?? 'pending',
          currentAvailableMinor,
          occurrence.amountMinor,
          wallet.currencyCode,
          true
        );
        if (!preview.ok) return preview;

        if (preview.data.isOverspent) {
          const warning: OverspendWarning = {
            postingId: 'recurring:' + occurrence.id,
            budgetPeriodId: period.id,
            envelopeId: envelope.id,
            envelopeName: envelope.name,
            currencyCode: wallet.currencyCode,
            currentAvailableMinor,
            requestedMinor: occurrence.amountMinor,
            projectedAvailableMinor: preview.data.projectedAvailableMinor,
            shortfallMinor: preview.data.shortfallMinor,
          };
          if (!matchesOverspendWarning(reviewedWarning, warning)) {
            return ok({ status: 'overspend_confirmation_required', warning });
          }
        }

        if (existingPeriod) {
          envelopePeriodId = existingPeriod.id;
        } else {
          const now = Date.now();
          envelopePeriodId = createRecordId();
          await db.runAsync(
            `INSERT INTO envelope_periods (
               id, created_at, updated_at, envelope_id, budget_period_id
             ) VALUES (?, ?, ?, ?, ?);`,
            envelopePeriodId,
            now,
            now,
            envelope.id,
            period.id
          );
        }

        envelopeAvailableByPeriodId[envelopePeriodId] = currentAvailableMinor;
      }
    }

    const plan = buildExpensePostingPlan({
      accountId: occurrence.accountId,
      currencyCode: wallet.currencyCode,
      amountMinor: occurrence.amountMinor,
      occurredAt: occurrence.dueAt,
      memo: `Recurring bill: ${occurrence.ruleName}`,
      sourceKind: 'recurring_approval',
      sourceRef: occurrence.id,
      idempotencyKey: `recurring:${occurrence.id}`,
      splits: [
        {
          categoryId: occurrence.categoryId,
          categoryKind: occurrence.categoryId ? 'expense' : null,
          envelopePeriodId,
          amountMinor: occurrence.amountMinor,
        },
      ],
      envelopeAvailableByPeriodId,
      confirmOverspend: Boolean(reviewedWarning),
    });
    if (!plan.ok) return plan;

    const posting = plan.data.posting;
    const transactionId = createRecordId();
    const now = Date.now();

    await db.runAsync(
      `INSERT INTO financial_transactions (
         id, created_at, updated_at, account_id, counterparty_account_id,
         transaction_type, amount_minor, currency_code, occurred_at, memo,
         merchant, source_kind, source_ref, idempotency_key
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      transactionId,
      now,
      now,
      posting.accountId,
      posting.counterpartyAccountId,
      posting.transactionType,
      posting.amountMinor,
      posting.currencyCode,
      posting.occurredAt,
      posting.memo,
      posting.merchant,
      posting.sourceKind,
      posting.sourceRef,
      posting.idempotencyKey
    );

    for (const entry of posting.ledgerEntries) {
      await db.runAsync(
        `INSERT INTO ledger_entries (
           id, transaction_id, account_id, signed_amount_minor, currency_code, created_at
         ) VALUES (?, ?, ?, ?, ?, ?);`,
        createRecordId(),
        transactionId,
        entry.accountId,
        entry.signedAmountMinor,
        entry.currencyCode,
        now
      );
    }

    for (const split of posting.splits) {
      await db.runAsync(
        `INSERT INTO transaction_splits (
           id, transaction_id, category_id, envelope_period_id, amount_minor, memo, sort_order
         ) VALUES (?, ?, ?, ?, ?, ?, ?);`,
        createRecordId(),
        transactionId,
        split.categoryId,
        split.envelopePeriodId,
        split.amountMinor,
        split.memo,
        split.sortOrder
      );
    }

    await db.runAsync(
      `UPDATE recurring_occurrences
       SET status = 'approved',
           approved_at = ?,
           posted_transaction_id = ?,
           updated_at = ?
       WHERE id = ? AND status = 'pending';`,
      now,
      transactionId,
      now,
      occurrence.id
    );

    return ok({ status: 'approved', transactionId });
  });
}
