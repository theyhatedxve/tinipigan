import type { SQLiteDatabase } from 'expo-sqlite';

import { runSessionWrite } from '../auth/authService';
import { getActiveDatabase } from '../database/connection';
import { createRecordId } from '../utils/id';
import { fail, ok, type ActionResult } from '../utils/result';
import { DEFAULT_CURRENCY_CODE } from './moneyMath';

export const EXTRA_MONEY_ENVELOPE_NAME = 'Extra Money';

export const INCOME_CATEGORIES = [
  'Salary',
  'Bonus',
  'Freelance',
  'Commission',
  'Business',
  'Side Hustle',
  'Allowance',
  'Gift',
  'Refund',
  'Cashback',
  'Interest',
  'Other',
] as const;

export const EXPENSE_CATEGORIES = [
  'Food',
  'Transport',
  'Bills',
  'Shopping',
  'Fun',
  'Health',
  'Phone',
  'Fees',
  'Other',
] as const;

export const ENVELOPE_PALETTE = [
  '#7525D8', // Tinipigan Purple
  '#2563EB', // Cobalt Blue
  '#0891B2', // Teal
  '#16A34A', // Emerald
  '#D97706', // Amber
  '#DB2777', // Rose
] as const;

export type CashflowKind = 'income' | 'expense';

export type CashflowRecord = {
  id: string;
  kind: CashflowKind;
  source: string;
  amountMinor: number;
  currencyCode: string;
  categoryName: string;
  occurredAt: number;
  notes: string;
  envelopeName: string | null;
};

export type LiteralEnvelopeCard = {
  id: string;
  name: string;
  currencyCode: string;
  colorToken: string;
  isExtraMoney: boolean;
  allocatedMinor: number;
  spentMinor: number;
  balanceMinor: number;
};

export type EnvelopeOverviewSnapshot = {
  currencyCode: string;
  totalBalanceMinor: number;
  envelopes: LiteralEnvelopeCard[];
};

function currentMonthBounds(now = new Date()): {
  label: string;
  startDate: string;
  endDate: string;
} {
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const mm = String(m).padStart(2, '0');
  const lastDay = new Date(y, m, 0).getDate();
  return {
    label: `${y}-${mm}`,
    startDate: `${y}-${mm}-01`,
    endDate: `${y}-${mm}-${String(lastDay).padStart(2, '0')}`,
  };
}

async function ensureDefaultAccount(
  db: SQLiteDatabase,
  currencyCode: string
): Promise<string> {
  const existing = await db.getFirstAsync<{ id: string }>(
    `SELECT id FROM financial_accounts
     WHERE deleted_at IS NULL AND is_archived = 0 AND currency_code = ?
     ORDER BY sort_order ASC, created_at ASC LIMIT 1;`,
    currencyCode
  );
  if (existing) return existing.id;

  const id = createRecordId();
  const now = Date.now();
  await db.runAsync(
    `INSERT INTO financial_accounts (
       id, created_at, updated_at, name, account_type, currency_code,
       opening_balance_minor, include_in_budget, is_archived, sort_order
     ) VALUES (?, ?, ?, 'Main Wallet', 'cash', ?, 0, 1, 0, 0);`,
    id,
    now,
    now,
    currencyCode
  );
  return id;
}

async function ensureCategory(
  db: SQLiteDatabase,
  name: string,
  kind: CashflowKind
): Promise<string> {
  const cleanName = name.trim() || 'Other';
  const existing = await db.getFirstAsync<{ id: string }>(
    `SELECT id FROM financial_categories
     WHERE deleted_at IS NULL AND kind = ? AND lower(name) = lower(?)
     LIMIT 1;`,
    kind,
    cleanName
  );
  if (existing) return existing.id;

  const id = createRecordId();
  const now = Date.now();
  await db.runAsync(
    `INSERT INTO financial_categories (
       id, created_at, updated_at, name, kind, parent_category_id, sort_order
     ) VALUES (?, ?, ?, ?, ?, NULL, 0);`,
    id,
    now,
    now,
    cleanName,
    kind
  );
  return id;
}

async function ensureOpenPeriod(
  db: SQLiteDatabase,
  currencyCode: string
): Promise<string> {
  const bounds = currentMonthBounds();
  const existing = await db.getFirstAsync<{ id: string }>(
    `SELECT id FROM budget_periods
     WHERE deleted_at IS NULL AND start_date = ? AND end_date = ? AND currency_code = ?
     LIMIT 1;`,
    bounds.startDate,
    bounds.endDate,
    currencyCode
  );
  if (existing) return existing.id;

  const id = createRecordId();
  const now = Date.now();
  await db.runAsync(
    `INSERT INTO budget_periods (
       id, created_at, updated_at, label, start_date, end_date, currency_code, status
     ) VALUES (?, ?, ?, ?, ?, ?, ?, 'open');`,
    id,
    now,
    now,
    bounds.label,
    bounds.startDate,
    bounds.endDate,
    currencyCode
  );
  return id;
}

async function ensureEnvelopePeriod(
  db: SQLiteDatabase,
  envelopeId: string,
  periodId: string
): Promise<string> {
  const existing = await db.getFirstAsync<{ id: string }>(
    `SELECT id FROM envelope_periods
     WHERE deleted_at IS NULL AND envelope_id = ? AND budget_period_id = ?
     LIMIT 1;`,
    envelopeId,
    periodId
  );
  if (existing) return existing.id;

  const id = createRecordId();
  const now = Date.now();
  await db.runAsync(
    `INSERT INTO envelope_periods (
       id, created_at, updated_at, envelope_id, budget_period_id, opening_rollover_minor
     ) VALUES (?, ?, ?, ?, ?, 0);`,
    id,
    now,
    now,
    envelopeId,
    periodId
  );
  return id;
}

async function ensureExtraMoneyEnvelope(
  db: SQLiteDatabase,
  currencyCode: string
): Promise<string> {
  const existing = await db.getFirstAsync<{ id: string }>(
    `SELECT id FROM budget_envelopes
     WHERE deleted_at IS NULL AND currency_code = ? AND lower(name) = lower(?)
     LIMIT 1;`,
    currencyCode,
    EXTRA_MONEY_ENVELOPE_NAME
  );
  if (existing) return existing.id;

  const id = createRecordId();
  const now = Date.now();
  await db.runAsync(
    `INSERT INTO budget_envelopes (
       id, created_at, updated_at, name, currency_code, category_id, color_token, is_archived, sort_order
     ) VALUES (?, ?, ?, ?, ?, NULL, '#7525D8', 0, -1);`,
    id,
    now,
    now,
    EXTRA_MONEY_ENVELOPE_NAME,
    currencyCode
  );
  return id;
}

export async function createLiteralEnvelope(
  name: string,
  colorToken: string,
  currencyCode = DEFAULT_CURRENCY_CODE
): Promise<ActionResult<string>> {
  const cleanName = name.trim();
  if (!cleanName || cleanName.length > 60) {
    return fail('Enter an envelope name (1–60 characters).');
  }
  return runSessionWrite(async (db) => {
    const id = createRecordId();
    const now = Date.now();
    await db.runAsync(
      `INSERT INTO budget_envelopes (
         id, created_at, updated_at, name, currency_code, category_id, color_token, is_archived, sort_order
       ) VALUES (?, ?, ?, ?, ?, NULL, ?, 0, 10);`,
      id,
      now,
      now,
      cleanName,
      currencyCode,
      colorToken
    );
    const periodId = await ensureOpenPeriod(db, currencyCode);
    await ensureEnvelopePeriod(db, id, periodId);
    return ok(id);
  });
}

export async function loadLiteralEnvelopes(
  currencyCode = DEFAULT_CURRENCY_CODE
): Promise<ActionResult<EnvelopeOverviewSnapshot>> {
  const db = getActiveDatabase();
  if (!db) return fail('Database is locked.');

  try {
    // Ensure Extra Money exists on first open
    await runSessionWrite(async (wdb) => {
      const extraId = await ensureExtraMoneyEnvelope(wdb, currencyCode);
      const periodId = await ensureOpenPeriod(wdb, currencyCode);
      await ensureEnvelopePeriod(wdb, extraId, periodId);
      return ok(extraId);
    });

    const rows = await db.getAllAsync<{
      id: string;
      name: string;
      currencyCode: string;
      colorToken: string | null;
      allocatedMinor: number;
      spentMinor: number;
    }>(
      `SELECT
         e.id,
         e.name,
         e.currency_code AS currencyCode,
         e.color_token AS colorToken,
         COALESCE((
           SELECT SUM(ep.opening_rollover_minor)
           FROM envelope_periods ep
           WHERE ep.envelope_id = e.id AND ep.deleted_at IS NULL
         ), 0)
         + COALESCE((
           SELECT SUM(m.amount_minor)
           FROM envelope_movements m
           JOIN envelope_periods ep ON ep.id = m.envelope_period_id
           WHERE ep.envelope_id = e.id AND ep.deleted_at IS NULL
         ), 0) AS allocatedMinor,
         COALESCE((
           SELECT SUM(s.amount_minor)
           FROM transaction_splits s
           JOIN financial_transactions t ON t.id = s.transaction_id
           JOIN envelope_periods ep ON ep.id = s.envelope_period_id
           WHERE ep.envelope_id = e.id
             AND ep.deleted_at IS NULL
             AND t.deleted_at IS NULL
             AND t.status = 'posted'
             AND t.transaction_type = 'expense'
         ), 0) AS spentMinor
       FROM budget_envelopes e
       WHERE e.deleted_at IS NULL AND e.is_archived = 0 AND e.currency_code = ?
       ORDER BY CASE WHEN lower(e.name) = lower(?) THEN 0 ELSE 1 END ASC, e.created_at ASC;`,
      currencyCode,
      EXTRA_MONEY_ENVELOPE_NAME
    );

    const envelopes: LiteralEnvelopeCard[] = rows.map((row, idx) => {
      const allocatedMinor = Number(row.allocatedMinor) || 0;
      const spentMinor = Number(row.spentMinor) || 0;
      const isExtraMoney =
        row.name.toLowerCase() === EXTRA_MONEY_ENVELOPE_NAME.toLowerCase();
      return {
        id: row.id,
        name: row.name,
        currencyCode: row.currencyCode,
        colorToken:
          row.colorToken || ENVELOPE_PALETTE[idx % ENVELOPE_PALETTE.length],
        isExtraMoney,
        allocatedMinor,
        spentMinor,
        balanceMinor: allocatedMinor - spentMinor,
      };
    });

    const totalBalanceMinor = envelopes.reduce(
      (sum, env) => sum + env.balanceMinor,
      0
    );

    return ok({
      currencyCode,
      totalBalanceMinor,
      envelopes,
    });
  } catch {
    return fail('Could not load envelopes.');
  }
}

export async function listCashflowRecords(
  kind: CashflowKind
): Promise<ActionResult<CashflowRecord[]>> {
  const db = getActiveDatabase();
  if (!db) return fail('Database is locked.');

  try {
    const rows = await db.getAllAsync<{
      id: string;
      source: string | null;
      amountMinor: number;
      currencyCode: string;
      categoryName: string | null;
      occurredAt: number;
      notes: string | null;
      envelopeName: string | null;
    }>(
      `SELECT
         t.id,
         t.merchant AS source,
         t.amount_minor AS amountMinor,
         t.currency_code AS currencyCode,
         (SELECT c.name FROM transaction_splits s
           JOIN financial_categories c ON c.id = s.category_id
           WHERE s.transaction_id = t.id LIMIT 1) AS categoryName,
         t.occurred_at AS occurredAt,
         t.memo AS notes,
         (SELECT e.name FROM transaction_splits s
           JOIN envelope_periods ep ON ep.id = s.envelope_period_id
           JOIN budget_envelopes e ON e.id = ep.envelope_id
           WHERE s.transaction_id = t.id LIMIT 1) AS envelopeName
       FROM financial_transactions t
       WHERE t.deleted_at IS NULL
         AND t.status = 'posted'
         AND t.transaction_type = ?
         AND t.source_kind != 'reversal'
       ORDER BY t.occurred_at DESC, t.created_at DESC;`,
      kind
    );

    return ok(
      rows.map((row) => ({
        id: row.id,
        kind,
        source: row.source?.trim() || row.categoryName || (kind === 'income' ? 'Income' : 'Expense'),
        amountMinor: Number(row.amountMinor) || 0,
        currencyCode: row.currencyCode || DEFAULT_CURRENCY_CODE,
        categoryName: row.categoryName || 'Other',
        occurredAt: row.occurredAt,
        notes: row.notes || '',
        envelopeName: row.envelopeName ?? null,
      }))
    );
  } catch {
    return fail(`Could not load ${kind} records.`);
  }
}

export type SaveIncomeInput = {
  id?: string;
  source: string;
  amountMinor: number;
  currencyCode: string;
  categoryName: string;
  occurredAt: number;
  notes: string;
  allocations: { envelopeId: string; amountMinor: number }[];
};

export async function saveIncomeRecord(
  input: SaveIncomeInput
): Promise<ActionResult<string>> {
  if (!Number.isFinite(input.amountMinor) || input.amountMinor <= 0) {
    return fail('Enter an amount greater than 0.');
  }

  const allocatedSum = input.allocations.reduce(
    (sum, a) => sum + Math.max(0, a.amountMinor),
    0
  );
  if (allocatedSum > input.amountMinor) {
    return fail('Envelope allocations cannot exceed the total income amount.');
  }

  const extraMoneyMinor = input.amountMinor - allocatedSum;

  return runSessionWrite(async (db) => {
    const accountId = await ensureDefaultAccount(db, input.currencyCode);
    const categoryId = await ensureCategory(db, input.categoryName, 'income');
    const periodId = await ensureOpenPeriod(db, input.currencyCode);
    const extraEnvelopeId = await ensureExtraMoneyEnvelope(
      db,
      input.currencyCode
    );
    const now = Date.now();

    if (input.id) {
      // Edit existing income record (update transaction, ledger, split)
      const prev = await db.getFirstAsync<{ amountMinor: number }>(
        'SELECT amount_minor AS amountMinor FROM financial_transactions WHERE id = ? AND deleted_at IS NULL;',
        input.id
      );
      if (!prev) return fail('Income record not found.');
      const delta = input.amountMinor - prev.amountMinor;

      await db.runAsync(
        `UPDATE financial_transactions
         SET updated_at = ?, amount_minor = ?, currency_code = ?, occurred_at = ?,
             merchant = ?, memo = ?
         WHERE id = ?;`,
        now,
        input.amountMinor,
        input.currencyCode,
        input.occurredAt,
        input.source.trim() || input.categoryName,
        input.notes.trim() || null,
        input.id
      );
      await db.runAsync(
        `UPDATE ledger_entries SET signed_amount_minor = ?, currency_code = ?
         WHERE transaction_id = ?;`,
        input.amountMinor,
        input.currencyCode,
        input.id
      );
      await db.runAsync(
        `UPDATE transaction_splits SET category_id = ?, amount_minor = ?
         WHERE transaction_id = ?;`,
        categoryId,
        input.amountMinor,
        input.id
      );

      if (delta !== 0) {
        const extraEpId = await ensureEnvelopePeriod(
          db,
          extraEnvelopeId,
          periodId
        );
        const movId = createRecordId();
        await db.runAsync(
          `INSERT INTO envelope_movements (
             id, envelope_period_id, movement_type, amount_minor,
             occurred_at, source_id, transfer_group_id, memo, idempotency_key
           ) VALUES (?, ?, 'adjustment', ?, ?, ?, NULL, ?, ?);`,
          movId,
          extraEpId,
          delta,
          now,
          input.id,
          `Income edit: ${input.source.trim() || input.categoryName}`,
          `inc_edit_${movId}`
        );
      }

      return ok(input.id);
    }

    const txId = createRecordId();
    await db.runAsync(
      `INSERT INTO financial_transactions (
         id, created_at, updated_at, account_id, counterparty_account_id,
         transaction_type, status, amount_minor, currency_code, occurred_at,
         memo, merchant, source_kind, idempotency_key
       ) VALUES (?, ?, ?, ?, NULL, 'income', 'posted', ?, ?, ?, ?, ?, 'manual', ?);`,
      txId,
      now,
      now,
      accountId,
      input.amountMinor,
      input.currencyCode,
      input.occurredAt,
      input.notes.trim() || null,
      input.source.trim() || input.categoryName,
      `inc_${txId}`
    );

    await db.runAsync(
      `INSERT INTO ledger_entries (
         id, transaction_id, account_id, signed_amount_minor, currency_code, created_at
       ) VALUES (?, ?, ?, ?, ?, ?);`,
      createRecordId(),
      txId,
      accountId,
      input.amountMinor,
      input.currencyCode,
      now
    );

    await db.runAsync(
      `INSERT INTO transaction_splits (
         id, transaction_id, category_id, envelope_period_id, amount_minor, memo, sort_order
       ) VALUES (?, ?, ?, NULL, ?, ?, 0);`,
      createRecordId(),
      txId,
      categoryId,
      input.amountMinor,
      input.notes.trim() || null
    );

    // Allocate requested envelope shares
    for (const alloc of input.allocations) {
      if (alloc.amountMinor <= 0) continue;
      const epId = await ensureEnvelopePeriod(db, alloc.envelopeId, periodId);
      const movId = createRecordId();
      await db.runAsync(
        `INSERT INTO envelope_movements (
           id, envelope_period_id, movement_type, amount_minor,
           occurred_at, source_id, transfer_group_id, memo, idempotency_key
         ) VALUES (?, ?, 'allocate', ?, ?, ?, NULL, ?, ?);`,
        movId,
        epId,
        alloc.amountMinor,
        input.occurredAt,
        txId,
        `From income: ${input.source.trim() || input.categoryName}`,
        `inc_alloc_${movId}`
      );
    }

    // Automatically route all remaining money into Extra Money envelope!
    if (extraMoneyMinor > 0) {
      const extraEpId = await ensureEnvelopePeriod(
        db,
        extraEnvelopeId,
        periodId
      );
      const movId = createRecordId();
      await db.runAsync(
        `INSERT INTO envelope_movements (
           id, envelope_period_id, movement_type, amount_minor,
           occurred_at, source_id, transfer_group_id, memo, idempotency_key
         ) VALUES (?, ?, 'allocate', ?, ?, ?, NULL, ?, ?);`,
        movId,
        extraEpId,
        extraMoneyMinor,
        input.occurredAt,
        txId,
        `Unallocated income: ${input.source.trim() || input.categoryName}`,
        `inc_extra_${movId}`
      );
    }

    return ok(txId);
  });
}

export type SaveExpenseInput = {
  id?: string;
  source: string;
  amountMinor: number;
  currencyCode: string;
  categoryName: string;
  occurredAt: number;
  notes: string;
  envelopeId?: string | null;
};

export async function saveExpenseRecord(
  input: SaveExpenseInput
): Promise<ActionResult<string>> {
  if (!Number.isFinite(input.amountMinor) || input.amountMinor <= 0) {
    return fail('Enter an amount greater than 0.');
  }

  return runSessionWrite(async (db) => {
    const accountId = await ensureDefaultAccount(db, input.currencyCode);
    const categoryId = await ensureCategory(db, input.categoryName, 'expense');
    const periodId = await ensureOpenPeriod(db, input.currencyCode);
    // Automatically deduct from Extra Money envelope unless user explicitly chose another envelope
    const targetEnvelopeId =
      input.envelopeId ||
      (await ensureExtraMoneyEnvelope(db, input.currencyCode));
    const envelopePeriodId = await ensureEnvelopePeriod(
      db,
      targetEnvelopeId,
      periodId
    );
    const now = Date.now();

    if (input.id) {
      const exists = await db.getFirstAsync<{ id: string }>(
        'SELECT id FROM financial_transactions WHERE id = ? AND deleted_at IS NULL;',
        input.id
      );
      if (!exists) return fail('Expense record not found.');

      await db.runAsync(
        `UPDATE financial_transactions
         SET updated_at = ?, amount_minor = ?, currency_code = ?, occurred_at = ?,
             merchant = ?, memo = ?
         WHERE id = ?;`,
        now,
        input.amountMinor,
        input.currencyCode,
        input.occurredAt,
        input.source.trim() || input.categoryName,
        input.notes.trim() || null,
        input.id
      );
      await db.runAsync(
        `UPDATE ledger_entries SET signed_amount_minor = ?, currency_code = ?
         WHERE transaction_id = ?;`,
        -input.amountMinor,
        input.currencyCode,
        input.id
      );
      await db.runAsync(
        `UPDATE transaction_splits SET category_id = ?, envelope_period_id = ?, amount_minor = ?
         WHERE transaction_id = ?;`,
        categoryId,
        envelopePeriodId,
        input.amountMinor,
        input.id
      );
      return ok(input.id);
    }

    const txId = createRecordId();
    await db.runAsync(
      `INSERT INTO financial_transactions (
         id, created_at, updated_at, account_id, counterparty_account_id,
         transaction_type, status, amount_minor, currency_code, occurred_at,
         memo, merchant, source_kind, idempotency_key
       ) VALUES (?, ?, ?, ?, NULL, 'expense', 'posted', ?, ?, ?, ?, ?, 'manual', ?);`,
      txId,
      now,
      now,
      accountId,
      input.amountMinor,
      input.currencyCode,
      input.occurredAt,
      input.notes.trim() || null,
      input.source.trim() || input.categoryName,
      `exp_${txId}`
    );

    await db.runAsync(
      `INSERT INTO ledger_entries (
         id, transaction_id, account_id, signed_amount_minor, currency_code, created_at
       ) VALUES (?, ?, ?, ?, ?, ?);`,
      createRecordId(),
      txId,
      accountId,
      -input.amountMinor,
      input.currencyCode,
      now
    );

    await db.runAsync(
      `INSERT INTO transaction_splits (
         id, transaction_id, category_id, envelope_period_id, amount_minor, memo, sort_order
       ) VALUES (?, ?, ?, ?, ?, ?, 0);`,
      createRecordId(),
      txId,
      categoryId,
      envelopePeriodId,
      input.amountMinor,
      input.notes.trim() || null
    );

    return ok(txId);
  });
}

export async function deleteCashflowRecord(
  id: string
): Promise<ActionResult<void>> {
  return runSessionWrite(async (db) => {
    const existing = await db.getFirstAsync<{
      transactionType: string;
      amountMinor: number;
      currencyCode: string;
    }>(
      `SELECT transaction_type AS transactionType, amount_minor AS amountMinor, currency_code AS currencyCode
       FROM financial_transactions WHERE id = ? AND deleted_at IS NULL;`,
      id
    );
    if (!existing) return fail('Record not found.');

    const now = Date.now();
    await db.runAsync(
      "UPDATE financial_transactions SET deleted_at = ?, status = 'voided', updated_at = ? WHERE id = ?;",
      now,
      now,
      id
    );

    // If deleting an income record, release its balance from Extra Money so envelopes stay synced.
    if (existing.transactionType === 'income') {
      const periodId = await ensureOpenPeriod(db, existing.currencyCode);
      const extraId = await ensureExtraMoneyEnvelope(db, existing.currencyCode);
      const extraEpId = await ensureEnvelopePeriod(db, extraId, periodId);
      const movId = createRecordId();
      await db.runAsync(
        `INSERT INTO envelope_movements (
           id, envelope_period_id, movement_type, amount_minor,
           occurred_at, source_id, transfer_group_id, memo, idempotency_key
         ) VALUES (?, ?, 'release', ?, ?, ?, NULL, 'Deleted income record', ?);`,
        movId,
        extraEpId,
        -existing.amountMinor,
        now,
        id,
        `inc_del_${movId}`
      );
    }

    return ok();
  });
}
