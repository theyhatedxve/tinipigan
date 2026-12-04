import type { SQLiteDatabase } from 'expo-sqlite';

import { runSessionWrite } from '../auth/authService';
import { getActiveDatabase } from '../database/connection';
import { createRecordId } from '../utils/id';
import { fail, ok, type ActionResult } from '../utils/result';
import { DEFAULT_CURRENCY_CODE, isValidMinorInt } from './moneyMath';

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
  incomeAllocations: IncomeAllocation[];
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
  currencyCode: string,
  date = new Date()
): Promise<string> {
  const bounds = currentMonthBounds(date);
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

export type IncomeAllocation = {
  envelopeId: string;
  name: string;
  amountMinor: number;
};

export type IncomeEnvelopeChoice = {
  id: string;
  name: string;
  currencyCode: string;
  colorToken: string;
};

type IncomeMovementTotal = IncomeAllocation & {
  incomeId: string;
  envelopePeriodId: string;
  budgetPeriodId: string;
  currencyCode: string;
  isClosed: 0 | 1;
};

function readIncomeMovementTotals(
  db: SQLiteDatabase,
  incomeId: string | null = null
) {
  return db.getAllAsync<IncomeMovementTotal>(
    `SELECT m.source_id AS incomeId,
            ep.id AS envelopePeriodId,
            ep.budget_period_id AS budgetPeriodId,
            e.id AS envelopeId, e.name,
            p.currency_code AS currencyCode,
            CASE WHEN p.status <> 'open'
                   OR p.deleted_at IS NOT NULL
                   OR ep.deleted_at IS NOT NULL THEN 1 ELSE 0 END AS isClosed,
            SUM(m.amount_minor) AS amountMinor
     FROM envelope_movements m
     JOIN envelope_periods ep ON ep.id = m.envelope_period_id
     JOIN budget_periods p ON p.id = ep.budget_period_id
     JOIN budget_envelopes e ON e.id = ep.envelope_id
     JOIN financial_transactions t ON t.id = m.source_id
     WHERE t.transaction_type = 'income' AND t.status = 'posted'
       AND t.deleted_at IS NULL
       AND (? IS NULL OR t.id = ?)
     GROUP BY m.source_id, ep.id
     HAVING SUM(m.amount_minor) <> 0;`,
    incomeId,
    incomeId
  );
}

async function appendIncomeMovement(
  db: SQLiteDatabase,
  incomeId: string,
  envelopePeriodId: string,
  kind: 'allocate' | 'adjustment' | 'release',
  amountMinor: number,
  occurredAt: number
) {
  const id = createRecordId();
  await db.runAsync(
    `INSERT INTO envelope_movements (
       id, envelope_period_id, movement_type, amount_minor,
       occurred_at, source_id, idempotency_key
     ) VALUES (?, ?, ?, ?, ?, ?, ?);`,
    id,
    envelopePeriodId,
    kind,
    amountMinor,
    occurredAt,
    incomeId,
    `income_movement:${id}`
  );
}

export async function listIncomeEnvelopeChoices(): Promise<
  ActionResult<IncomeEnvelopeChoice[]>
> {
  const db = getActiveDatabase();
  if (!db) return fail('Database is locked.');

  try {
    const choices = await db.getAllAsync<IncomeEnvelopeChoice>(
      `SELECT id, name, currency_code AS currencyCode,
              COALESCE(color_token, ?) AS colorToken
       FROM budget_envelopes
       WHERE deleted_at IS NULL AND is_archived = 0
         AND LOWER(name) <> LOWER(?)
       ORDER BY name COLLATE NOCASE, id;`,
      ENVELOPE_PALETTE[0],
      EXTRA_MONEY_ENVELOPE_NAME
    );
    return ok(choices);
  } catch {
    return fail('Could not load income envelopes.');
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

    const allocationsByIncome = new Map<string, Map<string, IncomeAllocation>>();
    if (kind === 'income') {
      for (const row of await readIncomeMovementTotals(db)) {
        if (row.name.toLowerCase() === EXTRA_MONEY_ENVELOPE_NAME.toLowerCase()) continue;
        const allocations = allocationsByIncome.get(row.incomeId) ?? new Map();
        const previousAmount = allocations.get(row.envelopeId)?.amountMinor ?? 0;
        allocations.set(row.envelopeId, {
          envelopeId: row.envelopeId,
          name: row.name,
          amountMinor: previousAmount + row.amountMinor,
        });
        allocationsByIncome.set(row.incomeId, allocations);
      }
    }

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
        incomeAllocations: Array.from(
          allocationsByIncome.get(row.id)?.values() ?? []
        ).filter((allocation) => allocation.amountMinor > 0),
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
  accountId?: string | null;
  allocations: { envelopeId: string; amountMinor: number }[];
};

async function resolveIncomePeriod(
  db: SQLiteDatabase,
  currencyCode: string,
  occurredAt: number
): Promise<ActionResult<string>> {
  const date = new Date(occurredAt);
  const bounds = currentMonthBounds(date);
  const periods = await db.getAllAsync<{
    id: string;
    status: string;
    startDate: string;
    endDate: string;
  }>(
    `SELECT id, status, start_date AS startDate, end_date AS endDate
     FROM budget_periods
     WHERE deleted_at IS NULL AND currency_code = ?
       AND start_date <= ? AND end_date >= ?
     LIMIT 2;`,
    currencyCode,
    bounds.endDate,
    bounds.startDate
  );
  const period = periods[0];
  if (!period) return ok(await ensureOpenPeriod(db, currencyCode, date));

  if (periods.length > 1 || period.startDate !== bounds.startDate ||
      period.endDate !== bounds.endDate) {
    return fail('Another budget period overlaps this month.');
  }
  if (period.status !== 'open') {
    return fail('Income cannot be allocated to a closed budget month.');
  }
  return ok(period.id);
}

export async function saveIncomeRecord(
  input: SaveIncomeInput
): Promise<ActionResult<string>> {
  if (!isValidMinorInt(input.amountMinor) || input.amountMinor <= 0) {
    return fail('Enter a valid amount greater than zero.');
  }
  if (!Number.isFinite(new Date(input.occurredAt).getTime())) {
    return fail('Enter a valid income date.');
  }

  const requested = new Map<string, number>();
  let allocatedMinor = 0;
  for (const allocation of input.allocations) {
    if (!isValidMinorInt(allocation.amountMinor) || allocation.amountMinor < 0) {
      return fail('Enter a valid amount for each envelope.');
    }
    allocatedMinor += allocation.amountMinor;
    if (allocatedMinor > input.amountMinor) {
      return fail('Envelope allocations cannot exceed the total income amount.');
    }
    if (allocation.amountMinor > 0) {
      const previous = requested.get(allocation.envelopeId) ?? 0;
      requested.set(allocation.envelopeId, previous + allocation.amountMinor);
    }
  }

  return runSessionWrite(async (db) => {
    const existing = input.id
      ? await db.getFirstAsync<{
          currencyCode: string;
          occurredAt: number;
          requestKey: string;
        }>(
          `SELECT currency_code AS currencyCode, occurred_at AS occurredAt,
                  idempotency_key AS requestKey
           FROM financial_transactions
           WHERE id = ? AND transaction_type = 'income'
             AND status = 'posted' AND deleted_at IS NULL
             AND source_kind <> 'reversal';`,
          input.id
        )
      : null;

    if (input.id && !existing) return fail('Income record not found.');
    if (existing && existing.currencyCode !== input.currencyCode) {
      return fail('The currency of saved income cannot be changed.');
    }

    const id = input.id ?? createRecordId();
    const previous = existing ? await readIncomeMovementTotals(db, id) : [];
    if (previous.some((row) => row.isClosed === 1)) {
      return fail('This income affects a closed budget month.');
    }
    if (previous.some((row) => row.currencyCode !== input.currencyCode)) {
      return fail('This income has allocations in another currency.');
    }

    const now = Date.now();
    const source = input.source.trim() || input.categoryName;
    const memo = input.notes.trim() || null;
    const categoryId = await ensureCategory(db, input.categoryName, 'income');
    const managesAllocations = !existing || existing.requestKey.startsWith('inc_')
      || previous.length > 0 || requested.size > 0;

    const changes = new Map<string, number>();
    for (const row of previous) {
      changes.set(row.envelopePeriodId, -row.amountMinor);
    }

    if (managesAllocations) {
      const originalPeriods = new Set(previous.map((row) => row.budgetPeriodId));
      const sameMonth = existing &&
        currentMonthBounds(new Date(existing.occurredAt)).label ===
        currentMonthBounds(new Date(input.occurredAt)).label;
      const firstAllocation = previous[0];
      const period = sameMonth && originalPeriods.size === 1 && firstAllocation
        ? ok(firstAllocation.budgetPeriodId)
        : await resolveIncomePeriod(db, input.currencyCode, input.occurredAt);
      if (!period.ok) return period;

      for (const envelopeId of requested.keys()) {
        const saved = previous.some((row) => row.envelopeId === envelopeId);
        const envelope = await db.getFirstAsync<{ id: string }>(
          `SELECT id FROM budget_envelopes
           WHERE id = ? AND currency_code = ? AND LOWER(name) <> LOWER(?)
             AND (? = 1 OR (deleted_at IS NULL AND is_archived = 0));`,
          envelopeId,
          input.currencyCode,
          EXTRA_MONEY_ENVELOPE_NAME,
          saved ? 1 : 0
        );
        if (!envelope) return fail('Choose an envelope in the income currency.');
      }

      const remainder = input.amountMinor - allocatedMinor;
      if (remainder > 0) {
        const extraId = await ensureExtraMoneyEnvelope(db, input.currencyCode);
        requested.set(extraId, remainder);
      }

      for (const [envelopeId, amountMinor] of requested) {
        const envelopePeriodId = await ensureEnvelopePeriod(db, envelopeId, period.data);
        changes.set(envelopePeriodId, (changes.get(envelopePeriodId) ?? 0) + amountMinor);
      }
    }

    if (existing) {
      if (input.accountId) {
        await db.runAsync(
          `UPDATE financial_transactions
           SET updated_at = ?, account_id = ?, amount_minor = ?, occurred_at = ?, merchant = ?, memo = ?
           WHERE id = ?;`,
          now, input.accountId, input.amountMinor, input.occurredAt, source, memo, id
        );
        await db.runAsync(
          'UPDATE ledger_entries SET account_id = ?, signed_amount_minor = ? WHERE transaction_id = ?;',
          input.accountId, input.amountMinor, id
        );
      } else {
        await db.runAsync(
          `UPDATE financial_transactions
           SET updated_at = ?, amount_minor = ?, occurred_at = ?, merchant = ?, memo = ?
           WHERE id = ?;`,
          now, input.amountMinor, input.occurredAt, source, memo, id
        );
        await db.runAsync(
          'UPDATE ledger_entries SET signed_amount_minor = ? WHERE transaction_id = ?;',
          input.amountMinor, id
        );
      }
      await db.runAsync(
        `UPDATE transaction_splits SET category_id = ?, amount_minor = ?, memo = ?
         WHERE transaction_id = ?;`,
        categoryId, input.amountMinor, memo, id
      );
    } else {
      const accountId =
        input.accountId || (await ensureDefaultAccount(db, input.currencyCode));
      await db.runAsync(
        `INSERT INTO financial_transactions (
           id, created_at, updated_at, account_id, transaction_type, status,
           amount_minor, currency_code, occurred_at, memo, merchant,
           source_kind, idempotency_key
         ) VALUES (?, ?, ?, ?, 'income', 'posted', ?, ?, ?, ?, ?, 'manual', ?);`,
        id, now, now, accountId, input.amountMinor, input.currencyCode,
        input.occurredAt, memo, source, `inc_${id}`
      );
      await db.runAsync(
        `INSERT INTO ledger_entries (
           id, transaction_id, account_id, signed_amount_minor, currency_code, created_at
         ) VALUES (?, ?, ?, ?, ?, ?);`,
        createRecordId(), id, accountId, input.amountMinor, input.currencyCode, now
      );
      await db.runAsync(
        `INSERT INTO transaction_splits (
           id, transaction_id, category_id, amount_minor, memo, sort_order
         ) VALUES (?, ?, ?, ?, ?, 0);`,
        createRecordId(), id, categoryId, input.amountMinor, memo
      );
    }

    for (const [envelopePeriodId, amountMinor] of changes) {
      if (amountMinor === 0) continue;
      await appendIncomeMovement(
        db, id, envelopePeriodId, existing ? 'adjustment' : 'allocate',
        amountMinor, existing ? now : input.occurredAt
      );
    }

    return ok(id);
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
  accountId?: string | null;
  envelopeId?: string | null;
};

export async function saveExpenseRecord(
  input: SaveExpenseInput
): Promise<ActionResult<string>> {
  if (!Number.isFinite(input.amountMinor) || input.amountMinor <= 0) {
    return fail('Enter an amount greater than 0.');
  }

  return runSessionWrite(async (db) => {
    const accountId =
      input.accountId || (await ensureDefaultAccount(db, input.currencyCode));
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
         SET updated_at = ?, account_id = ?, amount_minor = ?, currency_code = ?, occurred_at = ?,
             merchant = ?, memo = ?
         WHERE id = ?;`,
        now,
        accountId,
        input.amountMinor,
        input.currencyCode,
        input.occurredAt,
        input.source.trim() || input.categoryName,
        input.notes.trim() || null,
        input.id
      );
      await db.runAsync(
        `UPDATE ledger_entries SET account_id = ?, signed_amount_minor = ?, currency_code = ?
         WHERE transaction_id = ?;`,
        accountId,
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
    const existing = await db.getFirstAsync<{ transactionType: string }>(
      `SELECT transaction_type AS transactionType
       FROM financial_transactions
       WHERE id = ? AND deleted_at IS NULL;`,
      id
    );
    if (!existing) return fail('Record not found.');

    const now = Date.now();
    if (existing.transactionType === 'income') {
      const allocations = await readIncomeMovementTotals(db, id);
      if (allocations.some((row) => row.isClosed === 1)) {
        return fail('This income affects a closed budget month.');
      }

      for (const allocation of allocations) {
        await appendIncomeMovement(
          db, id, allocation.envelopePeriodId,
          allocation.amountMinor > 0 ? 'release' : 'adjustment',
          -allocation.amountMinor, now
        );
      }
    }

    await db.runAsync(
      `UPDATE financial_transactions
       SET deleted_at = ?, status = 'voided', updated_at = ? WHERE id = ?;`,
      now, now, id
    );
    return ok();
  });
}
