import { formatMinorToInput, parseMoneyInputToMinor } from '@mobile-logic/finance/moneyMath';
import { useState, type FormEvent } from 'react';
import { StudioDialog } from '../components/StudioUI';
import type { EditorProps } from '../components/useDraft';
import {
  changeStudio,
  dateKey,
  type Bill,
  type Entry,
  type EntryKind,
  type Envelope,
  type Finance,
  type Goal,
  type Wallet,
} from '../data/studio';
import { SpendingCalculatorDialog } from './SpendingCalculatorDialog';

export type FinanceDialog =
  | { kind: 'wallet'; value?: Wallet }
  | { kind: 'entry'; value?: Entry }
  | { kind: 'envelope'; value?: Envelope }
  | { kind: 'goal'; value?: Goal }
  | { kind: 'bill'; value?: Bill }
  | { kind: 'calculator' };

const titles = {
  wallet: 'Wallet',
  entry: 'Transaction',
  envelope: 'Envelope',
  goal: 'Savings goal',
  bill: 'Recurring bill',
  calculator: 'Spending calculator',
};

export function FinanceForm({
  dialog,
  finance,
  busy,
  run,
  onClose,
  error,
}: Pick<EditorProps, 'busy' | 'run' | 'error'> & {
  dialog: FinanceDialog;
  finance: Finance;
  onClose: () => void;
}) {
  const [entryKind, setEntryKind] = useState<EntryKind>(
    dialog.kind === 'entry' ? dialog.value?.kind ?? 'expense' : 'expense',
  );
  const [localError, setLocalError] = useState('');

  if (dialog.kind === 'calculator') {
    return <SpendingCalculatorDialog finance={finance} onClose={onClose} />;
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLocalError('');
    const form = new FormData(event.currentTarget);
    const text = (key: string) => String(form.get(key) ?? '').trim();
    const parseAmount = (key: string, allowNegative = false) =>
      parseMoneyInputToMinor(text(key), allowNegative, 'PHP');
    const apply = (value: Parameters<typeof changeStudio>[0]) =>
      run(() => changeStudio(value), onClose);

    switch (dialog.kind) {
      case 'wallet': {
        const opening = parseAmount('opening', true);
        if (!opening.ok) return setLocalError(opening.error);
        apply({
          type: 'finance',
          value: {
            type: 'wallet',
            value: { id: dialog.value?.id ?? '', name: text('name'), kind: text('kind'), openingCents: opening.data },
          },
        });
        break;
      }
      case 'entry': {
        const cents = parseAmount('amount', false);
        if (!cents.ok) return setLocalError(cents.error);
        if (cents.data <= 0) return setLocalError('Enter an amount greater than zero.');
        const walletId = text('wallet');
        const targetId = entryKind === 'transfer' ? text('target') : null;
        if (entryKind === 'transfer' && walletId === targetId) {
          return setLocalError('Choose two different wallets for a transfer.');
        }
        apply({
          type: 'finance',
          value: {
            type: 'entry',
            value: {
              id: dialog.value?.id ?? '',
              title: text('name'),
              date: text('date'),
              walletId,
              targetId,
              kind: entryKind,
              cents: cents.data,
              category: entryKind === 'transfer' ? '' : text('category'),
            },
          },
        });
        break;
      }
      case 'envelope': {
        const cents = parseAmount('amount', false);
        if (!cents.ok) return setLocalError(cents.error);
        if (cents.data <= 0) return setLocalError('Enter an amount greater than zero.');
        apply({
          type: 'finance',
          value: { type: 'envelope', value: { id: dialog.value?.id ?? '', name: text('name'), cents: cents.data } },
        });
        break;
      }
      case 'goal': {
        const target = parseAmount('amount', false);
        if (!target.ok) return setLocalError(target.error);
        if (target.data <= 0) return setLocalError('Enter a target amount greater than zero.');
        const saved = parseAmount('saved', false);
        if (!saved.ok) return setLocalError(saved.error);
        apply({
          type: 'finance',
          value: {
            type: 'goal',
            value: { id: dialog.value?.id ?? '', name: text('name'), targetCents: target.data, savedCents: saved.data },
          },
        });
        break;
      }
      case 'bill': {
        const cents = parseAmount('amount', false);
        if (!cents.ok) return setLocalError(cents.error);
        if (cents.data <= 0) return setLocalError('Enter an amount greater than zero.');
        apply({
          type: 'finance',
          value: {
            type: 'bill',
            value: { id: dialog.value?.id ?? '', name: text('name'), cents: cents.data, date: text('date') },
          },
        });
        break;
      }
    }
  }

  const value = dialog.value;
  const savedName = dialog.kind === 'entry' ? dialog.value?.title : dialog.value?.name;
  const defaultInput = (minor?: number) => (minor === undefined ? '' : formatMinorToInput(minor, 'PHP'));

  return (
    <StudioDialog title={(value ? 'Edit ' : 'Add ') + titles[dialog.kind].toLowerCase()} busy={busy} onClose={onClose}>
      <form className="fields" onSubmit={submit}>
        {(localError || error) && <p role="alert" className="error">{localError || error}</p>}
        <label>
          {dialog.kind === 'entry' ? 'Description' : 'Name'}
          <input name="name" maxLength={120} defaultValue={savedName} required disabled={busy} />
        </label>
        {dialog.kind === 'wallet' ? (
          <>
            <label>Wallet type<input name="kind" maxLength={80} defaultValue={dialog.value?.kind} disabled={busy} /></label>
            <label>Opening balance (₱)
              <input name="opening" type="text" inputMode="decimal" defaultValue={defaultInput(dialog.value?.openingCents) || '0.00'} required disabled={busy} />
            </label>
          </>
        ) : (
          <label>
            {dialog.kind === 'goal' ? 'Target amount (₱)' : 'Amount (₱)'}
            <input name="amount" type="text" inputMode="decimal" required disabled={busy}
              defaultValue={defaultInput(dialog.kind === 'goal' ? dialog.value?.targetCents : dialog.value?.cents)} />
          </label>
        )}
        {(dialog.kind === 'entry' || dialog.kind === 'bill') && (
          <label>{dialog.kind === 'bill' ? 'Next due date' : 'Date'}
            <input name="date" type="date" defaultValue={dialog.value?.date ?? dateKey()} min="0001-01-01" max="9999-12-31" required disabled={busy} />
          </label>
        )}
        {dialog.kind === 'goal' && (
          <label>Already saved (₱)
            <input name="saved" type="text" inputMode="decimal" defaultValue={defaultInput(dialog.value?.savedCents) || '0.00'} required disabled={busy} />
          </label>
        )}
        {dialog.kind === 'entry' && (
          <>
            <label>Type
              <select value={entryKind} onChange={(event) => setEntryKind(event.target.value as EntryKind)} disabled={busy}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
                <option value="transfer">Transfer</option>
              </select>
            </label>
            <label>{entryKind === 'transfer' ? 'From wallet' : 'Wallet'}
              <select name="wallet" defaultValue={dialog.value?.walletId} required disabled={busy}>
                {finance.wallets.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            {entryKind === 'transfer' ? (
              <label>To wallet
                <select name="target" defaultValue={dialog.value?.targetId ?? ''} required disabled={busy}>
                  <option value="" disabled>Choose a wallet</option>
                  {finance.wallets.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </label>
            ) : (
              <label>Category
                <input name="category" list="finance-categories" maxLength={120} defaultValue={dialog.value?.category} disabled={busy} />
                <datalist id="finance-categories">{finance.envelopes.map((item) => <option key={item.id}>{item.name}</option>)}</datalist>
              </label>
            )}
          </>
        )}
        <button type="submit" className="primary" disabled={busy}>Save {titles[dialog.kind].toLowerCase()}</button>
      </form>
    </StudioDialog>
  );
}
