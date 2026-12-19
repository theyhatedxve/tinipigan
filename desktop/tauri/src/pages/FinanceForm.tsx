import type { FormEvent } from 'react';
import { StudioDialog } from '../components/StudioUI';
import { centsFrom, changeStudio, dateKey, type Bill, type Entry, type EntryKind, type Envelope, type Finance, type Goal, type Wallet } from '../data/studio';
import type { EditorProps } from '../components/useDraft';
import { useState } from 'react';

export type FinanceDialog =
  { kind: 'wallet'; value?: Wallet } | { kind: 'entry'; value?: Entry } | { kind: 'envelope'; value?: Envelope } |
  { kind: 'goal'; value?: Goal } | { kind: 'bill'; value?: Bill } | { kind: 'calculator' };

const titles = { wallet: 'Wallet', entry: 'Transaction', envelope: 'Envelope', goal: 'Savings goal', bill: 'Recurring bill', calculator: 'Spending calculator' };

export function FinanceForm({ dialog, finance, busy, run, onClose, error }: Pick<EditorProps, 'busy' | 'run' | 'error'> & {
  dialog: FinanceDialog; finance: Finance; onClose: () => void;
}) {
  const [entryKind, setEntryKind] = useState<EntryKind>(dialog.kind === 'entry' ? dialog.value?.kind ?? 'expense' : 'expense');
  const [days, setDays] = useState(7);
  const [budget, setBudget] = useState('');
  const amount = (value?: number) => value === undefined ? '' : value / 100;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (key: string) => String(form.get(key) ?? '').trim();
    const money = (key: string) => centsFrom(text(key));
    const apply = (value: Parameters<typeof changeStudio>[0]) => run(() => changeStudio(value), onClose);
    switch (dialog.kind) {
      case 'wallet':
        apply({ type: 'finance', value: { type: 'wallet', value: { id: dialog.value?.id ?? '', name: text('name'), kind: text('kind'), openingCents: money('opening') } } });
        break;
      case 'entry':
        apply({ type: 'finance', value: { type: 'entry', value: { id: dialog.value?.id ?? '', title: text('name'), date: text('date'), walletId: text('wallet'), targetId: entryKind === 'transfer' ? text('target') : null, kind: entryKind, cents: money('amount'), category: entryKind === 'transfer' ? '' : text('category') } } });
        break;
      case 'envelope':
        apply({ type: 'finance', value: { type: 'envelope', value: { id: dialog.value?.id ?? '', name: text('name'), cents: money('amount') } } });
        break;
      case 'goal':
        apply({ type: 'finance', value: { type: 'goal', value: { id: dialog.value?.id ?? '', name: text('name'), targetCents: money('amount'), savedCents: money('saved') } } });
        break;
      case 'bill':
        apply({ type: 'finance', value: { type: 'bill', value: { id: dialog.value?.id ?? '', name: text('name'), cents: money('amount'), date: text('date') } } });
        break;
    }
  }

  if (dialog.kind === 'calculator') return <StudioDialog title={titles.calculator} busy={false} onClose={onClose}>
    <div className="fields">
      <label>Available budget (₱)<input type="number" min="0" step=".01" value={budget} onChange={(event) => setBudget(event.target.value)} /></label>
      <label>Days remaining<input type="number" min="1" max="365" value={days || ''} onChange={(event) => setDays(Number(event.target.value))} /></label>
      <output>{days > 0 && Number(budget) >= 0 ? '₱' + (Number(budget) / days).toFixed(2) + ' per day' : 'Enter a valid budget and number of days.'}</output>
    </div>
  </StudioDialog>;

  const value = dialog.value;
  const savedName = dialog.kind === 'entry' ? dialog.value?.title : dialog.value?.name;
  return <StudioDialog title={(value ? 'Edit ' : 'Add ') + titles[dialog.kind].toLowerCase()} busy={busy} onClose={onClose}>
    <form className="fields" onSubmit={submit}>
      {error && <p role="alert" className="error">{error}</p>}
      <label>{dialog.kind === 'entry' ? 'Description' : 'Name'}<input name="name" maxLength={120} defaultValue={savedName} required disabled={busy} /></label>
      {dialog.kind === 'wallet' ? <>
        <label>Wallet type<input name="kind" maxLength={80} defaultValue={dialog.value?.kind} disabled={busy} /></label>
        <label>Opening balance (₱)<input name="opening" type="number" min="-100000000" max="100000000" step=".01" defaultValue={amount(dialog.value?.openingCents) || 0} required disabled={busy} /></label>
      </> : <label>{dialog.kind === 'goal' ? 'Target amount (₱)' : 'Amount (₱)'}<input name="amount" type="number" min=".01" max="100000000" step=".01"
        defaultValue={amount(dialog.kind === 'goal' ? dialog.value?.targetCents : dialog.value?.cents)} required disabled={busy} /></label>}
      {(dialog.kind === 'entry' || dialog.kind === 'bill') && <label>{dialog.kind === 'bill' ? 'Next due date' : 'Date'}
        <input name="date" type="date" defaultValue={dialog.value?.date ?? dateKey()} min="0001-01-01" max="9999-12-31" required disabled={busy} /></label>}
      {dialog.kind === 'goal' && <label>Already saved (₱)<input name="saved" type="number" min="0" max="100000000" step=".01"
        defaultValue={amount(dialog.value?.savedCents) || 0} required disabled={busy} /></label>}
      {dialog.kind === 'entry' && <>
        <label>Type<select value={entryKind} onChange={(event) => setEntryKind(event.target.value as EntryKind)} disabled={busy}>
          <option value="expense">Expense</option><option value="income">Income</option><option value="transfer">Transfer</option>
        </select></label>
        <label>{entryKind === 'transfer' ? 'From wallet' : 'Wallet'}<select name="wallet" defaultValue={dialog.value?.walletId} required disabled={busy}>
          {finance.wallets.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select></label>
        {entryKind === 'transfer' ? <label>To wallet<select name="target" defaultValue={dialog.value?.targetId ?? ''} required disabled={busy}>
          <option value="" disabled>Choose a wallet</option>
          {finance.wallets.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select></label> : <label>Category<input name="category" list="finance-categories" maxLength={120} defaultValue={dialog.value?.category} disabled={busy} />
          <datalist id="finance-categories">{finance.envelopes.map((item) => <option key={item.id}>{item.name}</option>)}</datalist></label>}
      </>}
      <button type="submit" className="primary" disabled={busy}>Save {titles[dialog.kind].toLowerCase()}</button>
    </form>
  </StudioDialog>;
}
