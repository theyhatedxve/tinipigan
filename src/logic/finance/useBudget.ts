import { useIsFocused } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { createRecordId } from '../utils/id';
import { fail, type ActionResult } from '../utils/result';
import {
  closeBudgetPeriodAndRollover,
  createBudgetPeriod,
  loadBudget,
  saveBudgetChange,
  type BudgetSnapshot,
} from './budgetRepository';
import {
  buildBudgetChange,
  buildPeriodRolloverPlan,
  nextBudgetMonth,
  parseBudgetSelection,
  parsePercentage,
  type AllocationLine,
  type BudgetChange,
} from './budgetRules';
import { createEnvelope } from './envelopeRepository';
import {
  listCategories,
  type FinanceCategory,
} from './financeCatalog';
import {
  DEFAULT_CURRENCY_CODE,
  formatMinorToMoney,
  parseMoneyInputToMinor,
} from './moneyMath';

type BudgetFilters = {
  month: string;
  currencyCode: string;
};

type BudgetMode = BudgetChange['kind'];

function initialFilters(): BudgetFilters {
  const date = new Date();

  return {
    month: `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, '0')}`,
    currencyCode: DEFAULT_CURRENCY_CODE,
  };
}

function divisionChange(
  snapshot: BudgetSnapshot,
  amount: string,
  percentages: Readonly<Record<string, string>>
): ActionResult<BudgetChange> {
  const total = parseMoneyInputToMinor(
    amount,
    false,
    snapshot.selection.currencyCode
  );
  if (!total.ok) return total;

  const shares: {
    envelopeId: string;
    basisPoints: number;
  }[] = [];

  for (const envelope of snapshot.envelopes) {
    const percentage = parsePercentage(
      percentages[envelope.id] ?? ''
    );
    if (!percentage.ok) return percentage;

    shares.push({
      envelopeId: envelope.id,
      basisPoints: percentage.data,
    });
  }

  return {
    ok: true,
    data: {
      kind: 'divide',
      amountMinor: total.data,
      shares,
    },
  };
}

export function useBudget() {
  const focused = useIsFocused();
  const [filters, setFilters] = useState(initialFilters);
  const filtersRef = useRef(filters);
  const [snapshot, setSnapshot] = useState<BudgetSnapshot | null>(null);
  const [categories, setCategories] = useState<FinanceCategory[]>([]);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [mode, setMode] = useState<BudgetMode>('allocate');
  const [sourceId, setSourceId] = useState('');
  const [destinationId, setDestinationId] = useState('');
  const [amount, setAmount] = useState('');
  const [percentages, setPercentages] = useState<Record<string, string>>({});

  const request = useRef<{
    signature: string;
    id: string;
  } | null>(null);

  const refresh = useCallback(async (selected: BudgetFilters) => {
    const [budget, expenseCategories] = await Promise.all([
      loadBudget(selected.month, selected.currencyCode),
      listCategories('expense'),
    ]);

    if (!budget.ok) {
      setSnapshot(null);
      setError(budget.error);
      return;
    }

    if (!expenseCategories.ok) {
      setSnapshot(null);
      setError(expenseCategories.error);
      return;
    }

    setSnapshot(budget.data);
    setCategories(expenseCategories.data);
  }, []);

  const reload = useCallback(async () => {
    if (inFlight.current) return;

    const selected = parseBudgetSelection(
      filtersRef.current.month,
      filtersRef.current.currencyCode
    );

    if (!selected.ok) {
      setSnapshot(null);
      setError(selected.error);
      return;
    }

    const normalized = {
      month: selected.data.month,
      currencyCode: selected.data.currencyCode,
    };

    filtersRef.current = normalized;
    setFilters(normalized);
    inFlight.current = true;
    setBusy(true);
    setError('');
    setMessage('');
    setSnapshot(null);

    try {
      await refresh(normalized);
    } catch {
      setError('Could not load this budget. Try again.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }, [refresh]);

  useEffect(() => {
    if (focused) void reload();
  }, [focused, reload]);

  function changeFilter(change: Partial<BudgetFilters>) {
    const next = { ...filtersRef.current, ...change };
    filtersRef.current = next;
    setFilters(next);
    setSnapshot(null);
    setError('');
    setMessage('');
  }

  async function execute(
    action: () => Promise<ActionResult<unknown>>,
    successMessage: string
  ): Promise<boolean> {
    if (inFlight.current) return false;

    inFlight.current = true;
    setBusy(true);
    setError('');
    setMessage('');

    try {
      const result = await action();

      if (!result.ok) {
        setError(result.error);
        return false;
      }

      setMessage(successMessage);
      setSnapshot(null);

      // A refresh failure does not change a successful save.
      try {
        await refresh(filtersRef.current);
      } catch {
        setError('Saved successfully. Reload the budget to see the result.');
      }

      return true;
    } catch {
      setError('Could not save the change. Try again.');
      return false;
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  async function openPeriod() {
    const selected = snapshot?.selection;
    if (!selected) return;

    await execute(
      () => createBudgetPeriod(
        selected.month,
        selected.currencyCode
      ),
      'Budget period created.'
    );
  }

  async function closeAndRollover() {
    const selected = snapshot?.selection;
    if (!selected || inFlight.current) return;

    inFlight.current = true;
    setBusy(true);
    setError('');
    setMessage('');

    try {
      const result = await closeBudgetPeriodAndRollover(
        selected.month,
        selected.currencyCode
      );

      if (!result.ok) {
        setError(result.error);
        return;
      }

      const nextFilters = {
        month: result.data.nextMonth,
        currencyCode: selected.currencyCode,
      };
      filtersRef.current = nextFilters;
      setFilters(nextFilters);
      setSnapshot(null);

      const parts = [
        `Closed ${selected.month} and opened ${result.data.nextMonth}.`,
      ];
      if (result.data.rolledPositiveMinor > 0) {
        parts.push(
          `Rolled forward ${formatMinorToMoney(
            result.data.rolledPositiveMinor,
            selected.currencyCode
          )}.`
        );
      }
      if (result.data.carriedDeficitMinor > 0) {
        parts.push(
          `Carried deficit ${formatMinorToMoney(
            result.data.carriedDeficitMinor,
            selected.currencyCode
          )}.`
        );
      }
      setMessage(parts.join(' '));

      try {
        await refresh(nextFilters);
      } catch {
        setError('Closed period. Reload the budget to see the next month.');
      }
    } catch {
      setError('Could not close this budget period. Try again.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  async function addEnvelope() {
    const selected = snapshot?.selection;
    if (!selected) return;

    const saved = await execute(
      () => createEnvelope({
        name,
        currencyCode: selected.currencyCode,
        categoryId: categoryId || undefined,
      }),
      'Envelope created.'
    );

    if (saved) {
      setName('');
      setCategoryId('');
    }
  }

  let preview: ActionResult<AllocationLine[]> | null = null;

  if (snapshot && mode === 'divide') {
    const change = divisionChange(snapshot, amount, percentages);
    preview = change.ok
      ? buildBudgetChange(change.data)
      : change;
  }

  async function saveAllocation() {
    if (!snapshot) return;

    const parsedAmount = parseMoneyInputToMinor(
      amount,
      false,
      snapshot.selection.currencyCode
    );
    if (!parsedAmount.ok) {
      setError(parsedAmount.error);
      return;
    }

    let change: BudgetChange;

    if (mode === 'divide') {
      const divided = divisionChange(snapshot, amount, percentages);
      if (!divided.ok) {
        setError(divided.error);
        return;
      }
      change = divided.data;
    } else if (mode === 'transfer') {
      change = {
        kind: 'transfer',
        sourceId,
        destinationId,
        amountMinor: parsedAmount.data,
      };
    } else {
      change = {
        kind: 'allocate',
        envelopeId: sourceId,
        amountMinor: parsedAmount.data,
      };
    }

    const planned = buildBudgetChange(change);
    if (!planned.ok) {
      setError(planned.error);
      return;
    }

    const selected = snapshot.selection;
    const signature = JSON.stringify({ selected, change });

    if (request.current?.signature !== signature) {
      request.current = {
        signature,
        id: createRecordId(),
      };
    }

    const requestId = request.current.id;
    const saved = await execute(
      () => saveBudgetChange(
        selected.month,
        selected.currencyCode,
        requestId,
        change
      ),
      mode === 'transfer'
        ? 'Allocation moved.'
        : 'Budget allocated.'
    );

    if (saved) {
      request.current = null;
      setAmount('');
    }
  }

  const nextMonthResult = snapshot
    ? nextBudgetMonth(snapshot.selection.month)
    : null;
  const rolloverPreviewResult = snapshot
    ? buildPeriodRolloverPlan(snapshot.envelopes)
    : null;

  return {
    filters,
    changeFilter,
    snapshot,
    categories,
    busy,
    error,
    message,
    reload,
    openPeriod,
    closeAndRollover,
    nextMonthLabel: nextMonthResult?.ok ? nextMonthResult.data : null,
    rolloverPreview: rolloverPreviewResult?.ok ? rolloverPreviewResult.data : null,
    name,
    setName,
    categoryId,
    setCategoryId,
    addEnvelope,
    mode,
    setMode,
    sourceId,
    setSourceId,
    destinationId,
    setDestinationId,
    amount,
    setAmount,
    percentages,
    setPercentage(id: string, value: string) {
      setPercentages((current) => ({
        ...current,
        [id]: value,
      }));
    },
    preview,
    saveAllocation,
  };
}
