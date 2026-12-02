import { fail, ok, type ActionResult } from '../utils/result';
import { normalizeCurrencyCode } from './ledgerRules';
import {
  divideMinorByBasisPoints,
  isValidMinorInt,
} from './moneyMath';

export type BudgetSelection = {
  month: string;
  currencyCode: string;
  startDate: string;
  endDate: string;
};

export type AllocationLine = {
  envelopeId: string;
  amountMinor: number;
};

export type BudgetChange =
  | {
      kind: 'allocate';
      envelopeId: string;
      amountMinor: number;
    }
  | {
      kind: 'transfer';
      sourceId: string;
      destinationId: string;
      amountMinor: number;
    }
  | {
      kind: 'divide';
      amountMinor: number;
      shares: {
        envelopeId: string;
        basisPoints: number;
      }[];
    };

export function parseBudgetSelection(
  month: string,
  currencyCode: string
): ActionResult<BudgetSelection> {
  const value = month.trim();

  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    return fail('Enter a month in YYYY-MM format.');
  }

  const year = Number(value.slice(0, 4));
  const monthNumber = Number(value.slice(5, 7));

  if (year < 1970 || year > 9999) {
    return fail('Choose a year between 1970 and 9999.');
  }

  const currency = normalizeCurrencyCode(currencyCode);
  if (!currency.ok) return currency;

  const lastDay = new Date(
    Date.UTC(year, monthNumber, 0)
  ).getUTCDate();

  return ok({
    month: value,
    currencyCode: currency.data,
    startDate: `${value}-01`,
    endDate: `${value}-${String(lastDay).padStart(2, '0')}`,
  });
}

export function parsePercentage(
  input: string
): ActionResult<number> {
  const value = input.trim() || '0';

  if (!/^\d{1,3}(?:\.\d{1,2})?$/.test(value)) {
    return fail('Use percentages with at most two decimal places.');
  }

  const [whole = '0', fraction = ''] = value.split('.');
  const basisPoints =
    Number(whole) * 100 + Number(fraction.padEnd(2, '0'));

  if (basisPoints > 10_000) {
    return fail('A percentage cannot exceed 100%.');
  }

  return ok(basisPoints);
}

export function buildBudgetChange(
  change: BudgetChange
): ActionResult<AllocationLine[]> {
  if (
    !isValidMinorInt(change.amountMinor) ||
    change.amountMinor <= 0
  ) {
    return fail('Enter an amount greater than zero.');
  }

  if (change.kind === 'allocate') {
    if (!change.envelopeId.trim()) {
      return fail('Choose an envelope.');
    }

    return ok([{
      envelopeId: change.envelopeId,
      amountMinor: change.amountMinor,
    }]);
  }

  if (change.kind === 'transfer') {
    if (!change.sourceId.trim() || !change.destinationId.trim()) {
      return fail('Choose both envelopes.');
    }

    if (change.sourceId === change.destinationId) {
      return fail('Choose two different envelopes.');
    }

    return ok([
      {
        envelopeId: change.sourceId,
        amountMinor: -change.amountMinor,
      },
      {
        envelopeId: change.destinationId,
        amountMinor: change.amountMinor,
      },
    ]);
  }

  // Stable ordering also makes rounding ties repeatable.
  const shares = [...change.shares].sort((a, b) =>
    a.envelopeId.localeCompare(b.envelopeId)
  );

  const ids = shares.map((share) => share.envelopeId);

  if (
    ids.some((id) => !id.trim()) ||
    new Set(ids).size !== ids.length
  ) {
    return fail('Choose each envelope only once.');
  }

  const divided = divideMinorByBasisPoints(
    change.amountMinor,
    shares.map((share) => share.basisPoints)
  );
  if (!divided.ok) return divided;

  return ok(
    shares
      .map((share, index) => ({
        envelopeId: share.envelopeId,
        amountMinor: divided.data[index] ?? 0,
      }))
      .filter((line) => line.amountMinor > 0)
  );
}
