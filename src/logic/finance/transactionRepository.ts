import type { SQLiteDatabase } from 'expo-sqlite';
import { runSessionWrite } from '../auth/authService';
import { getActiveDatabase } from '../database/connection';
import { createRecordId } from '../utils/id';
import { fail, ok, type ActionResult } from '../utils/result';
import type {
  CategoryKind,
  PlannedLedgerEntry,
  PlannedTransactionPosting,
  PlannedTransactionSplit,
} from './financeTypes';
import {
  buildExpensePostingPlan,
  buildIncomePostingPlan,
  buildReversalPostingPlan,
  buildTransferPostingPlan,
} from './ledgerRules';

type TransactionInput = {
  accountId: string;
  amountMinor: number;
  occurredAt: number;
  requestId: string;
  memo?: string;
} & (
  | { kind: 'income' | 'expense'; categoryId: string }
  | { kind: 'transfer'; destinationAccountId: string }
);

type TransactionHeader = Omit<PlannedTransactionPosting, 'ledgerEntries' | 'splits'> & {
  id: string;
};

function findHeader(db: SQLiteDatabase, id: string) {
  return db.getFirstAsync<TransactionHeader>(
    `SELECT id, account_id AS accountId,
            counterparty_account_id AS counterpartyAccountId,
            transaction_type AS transactionType, amount_minor AS amountMinor,
            currency_code AS currencyCode, occurred_at AS occurredAt, memo, merchant,
            source_kind AS sourceKind, source_ref AS sourceRef,
            idempotency_key AS idempotencyKey
     FROM financial_transactions
     WHERE id = ? AND status = 'posted' AND deleted_at IS NULL;`,
    id
  );
}

function readSplits(db: SQLiteDatabase, id: string) {
  return db.getAllAsync<PlannedTransactionSplit>(
    `SELECT category_id AS categoryId, envelope_period_id AS envelopePeriodId,
            amount_minor AS amountMinor, memo, sort_order AS sortOrder
     FROM transaction_splits WHERE transaction_id = ? ORDER BY sort_order, id;`,
    id
  );
}

function readLedgerEntries(db: SQLiteDatabase, id: string) {
  return db.getAllAsync<PlannedLedgerEntry>(
    `SELECT account_id AS accountId, signed_amount_minor AS signedAmountMinor,
            currency_code AS currencyCode
     FROM ledger_entries WHERE transaction_id = ?;`,
    id
  );
}

function findWallet(db: SQLiteDatabase, id: string) {
  return db.getFirstAsync<{ currencyCode: string }>(
    `SELECT currency_code AS currencyCode FROM financial_accounts
     WHERE id = ? AND deleted_at IS NULL AND is_archived = 0;`,
    id
  );
}

async function savePosting(db: SQLiteDatabase, posting: PlannedTransactionPosting) {
  const id = createRecordId();
  const now = Date.now();

  await db.runAsync(
    `INSERT INTO financial_transactions (
       id, created_at, updated_at, account_id, counterparty_account_id,
       transaction_type, amount_minor, currency_code, occurred_at, memo,
       merchant, source_kind, source_ref, idempotency_key
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    id, now, now, posting.accountId, posting.counterpartyAccountId,
    posting.transactionType, posting.amountMinor, posting.currencyCode,
    posting.occurredAt, posting.memo, posting.merchant, posting.sourceKind,
    posting.sourceRef, posting.idempotencyKey
  );

  for (const entry of posting.ledgerEntries) {
    await db.runAsync(
      `INSERT INTO ledger_entries (
         id, transaction_id, account_id, signed_amount_minor, currency_code, created_at
       ) VALUES (?, ?, ?, ?, ?, ?);`,
      createRecordId(), id, entry.accountId, entry.signedAmountMinor, entry.currencyCode, now
    );
  }

  for (const split of posting.splits) {
    await db.runAsync(
      `INSERT INTO transaction_splits (
         id, transaction_id, category_id, envelope_period_id, amount_minor, memo, sort_order
       ) VALUES (?, ?, ?, ?, ?, ?, ?);`,
      createRecordId(), id, split.categoryId, split.envelopePeriodId,
      split.amountMinor, split.memo, split.sortOrder
    );
  }
  return id;
}

async function checkRetry(
  db: SQLiteDatabase,
  id: string,
  input: TransactionInput
): Promise<ActionResult<string>> {
  const previous = await findHeader(db, id);
  const destination = input.kind === 'transfer' ? input.destinationAccountId : null;
  if (!previous || previous.sourceKind !== 'manual' ||
      previous.accountId !== input.accountId || previous.counterpartyAccountId !== destination ||
      previous.transactionType !== input.kind || previous.amountMinor !== input.amountMinor ||
      previous.occurredAt !== input.occurredAt || previous.memo !== (input.memo?.trim() || null)) {
    return fail('This transaction request was already used with different details.');
  }

  if (input.kind !== 'transfer') {
    const splits = await readSplits(db, id);
    if (splits.length !== 1 || splits[0]?.categoryId !== input.categoryId) {
      return fail('This transaction request was already used with different details.');
    }
  }
  return ok(id);
}

export async function postTransaction(input: TransactionInput): Promise<ActionResult<string>> {
  const requestId = input.requestId.trim();
  if (!requestId || requestId.length > 120) return fail('Invalid transaction request ID.');
  if (!Number.isSafeInteger(input.occurredAt) || input.occurredAt < 0) {
    return fail('Enter a valid transaction date.');
  }

  return runSessionWrite(async (db) => {
    const idempotencyKey = 'manual:' + requestId;
    const previous = await db.getFirstAsync<{ id: string }>(
      'SELECT id FROM financial_transactions WHERE idempotency_key = ?;',
      idempotencyKey
    );
    if (previous) return checkRetry(db, previous.id, input);

    const wallet = await findWallet(db, input.accountId);
    if (!wallet) return fail('Choose an active wallet.');

    const common = { amountMinor: input.amountMinor, occurredAt: input.occurredAt,
      idempotencyKey, memo: input.memo };

    if (input.kind === 'transfer') {
      const destination = await findWallet(db, input.destinationAccountId);
      if (!destination) return fail('Choose an active destination wallet.');

      const plan = buildTransferPostingPlan({
        ...common,
        sourceAccountId: input.accountId,
        sourceCurrencyCode: wallet.currencyCode,
        destinationAccountId: input.destinationAccountId,
        destinationCurrencyCode: destination.currencyCode,
      });
      return plan.ok ? ok(await savePosting(db, plan.data)) : plan;
    }

    const category = await db.getFirstAsync<{ kind: CategoryKind }>(
      'SELECT kind FROM financial_categories WHERE id = ? AND deleted_at IS NULL;',
      input.categoryId
    );
    if (category?.kind !== input.kind) return fail('Choose a category that matches the transaction.');

    const draft = {
      ...common,
      accountId: input.accountId,
      currencyCode: wallet.currencyCode,
      splits: [{
        categoryId: input.categoryId,
        categoryKind: category.kind,
        envelopePeriodId: null,
        amountMinor: input.amountMinor,
      }],
    };

    if (input.kind === 'income') {
      const plan = buildIncomePostingPlan(draft);
      return plan.ok ? ok(await savePosting(db, plan.data)) : plan;
    }
    const plan = buildExpensePostingPlan({
      ...draft,
      envelopeAvailableByPeriodId: {},
      confirmOverspend: false,
    });
    return plan.ok ? ok(await savePosting(db, plan.data.posting)) : plan;
  });
}

export async function reverseTransaction(id: string): Promise<ActionResult<string>> {
  return runSessionWrite(async (db) => {
    const original = await findHeader(db, id);
    if (!original || original.sourceKind === 'reversal') {
      return fail('Choose an original posted transaction to reverse.');
    }

    const previous = await db.getFirstAsync<{ id: string }>(
      `SELECT id FROM financial_transactions
       WHERE source_kind = 'reversal' AND source_ref = ?
         AND status = 'posted' AND deleted_at IS NULL;`,
      id
    );
    if (previous) return ok(previous.id);

    const ledgerEntries = await readLedgerEntries(db, id);
    if (ledgerEntries.length === 0) return fail('The original ledger entries are missing.');

    const plan = buildReversalPostingPlan({
      originalTransactionId: id,
      originalPosting: { ...original, ledgerEntries, splits: await readSplits(db, id) },
      occurredAt: Date.now(),
      idempotencyKey: 'reversal:' + id,
    });
    return plan.ok ? ok(await savePosting(db, plan.data)) : plan;
  });
}

export async function getTransaction(
  id: string
): Promise<ActionResult<PlannedTransactionPosting>> {
  const db = getActiveDatabase();
  if (!db) return fail('Unlock Tinipigan first.');

  try {
    const header = await findHeader(db, id);
    if (!header) return fail('Transaction not found.');
    const ledgerEntries = await readLedgerEntries(db, id);
    const splits = await readSplits(db, id);
    return ok({ ...header, ledgerEntries, splits });
  } catch {
    return fail('Could not load the transaction.');
  }
}
