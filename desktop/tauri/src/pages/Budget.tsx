import { subtractMinor, sumMinor } from '@mobile-logic/finance/moneyMath';
import { useState } from 'react';
import { DesignIcon, Empty, Meter, PageBar } from '../components/StudioUI';
import type { EditorProps } from '../components/useDraft';
import { balance, dateKey, localDate, money, shortDate, type Entry, type Finance } from '../data/studio';
import { FinanceForm, type FinanceDialog } from './FinanceForm';

function safeSum(values: number[]): number {
  const result = sumMinor(values);
  return result.ok ? result.data : 0;
}

export function Budget({ finance, busy, run, error }: Pick<EditorProps, 'busy' | 'run' | 'error'> & { finance: Finance }) {
  const [period, setPeriod] = useState(dateKey().slice(0, 7));
  const [filter, setFilter] = useState<'all' | Entry['kind']>('all');
  const [dialog, setDialog] = useState<FinanceDialog>();
  const { wallets, ledger, envelopes, goals, bills } = finance;
  const periodEntries = ledger.filter((entry) => entry.date.startsWith(period));
  const transactions = periodEntries
    .filter((entry) => filter === 'all' || entry.kind === filter)
    .sort((a, b) => b.date.localeCompare(a.date));
  const walletName = (id: string) => wallets.find((item) => item.id === id)?.name ?? '';
  const month = localDate(period + '-01').toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });

  const totalWalletMinor = safeSum(wallets.map((wallet) => balance(wallet, ledger)));
  const monthIncomeMinor = safeSum(periodEntries.filter((e) => e.kind === 'income').map((e) => e.cents));
  const monthExpenseMinor = safeSum(periodEntries.filter((e) => e.kind === 'expense').map((e) => e.cents));
  const netResult = subtractMinor(monthIncomeMinor, monthExpenseMinor);
  const netMonthMinor = netResult.ok ? netResult.data : 0;

  return (
    <section className="studio">
      <PageBar title={<>Budget & Wallets <span className="muted">· {month}</span></>}>
        <button onClick={() => setDialog({ kind: 'calculator' })}>Spending Calculator</button>
        <button className="primary" onClick={() => setDialog({ kind: wallets.length ? 'entry' : 'wallet' })}>
          <DesignIcon name="light-plus" /> {wallets.length ? 'Log Transaction' : 'Add Wallet'}
        </button>
      </PageBar>
      <div className="studio-grid">
        <div className="studio-main">
          <div className="section-head">
            <div>
              <strong className="balance">{money(totalWalletMinor)}</strong>
              <span className="muted"> across {wallets.length} local wallets</span>
              <div className="balance-details muted">
                <span className="success">Income: {money(monthIncomeMinor)}</span>
                <span>Expense: {money(monthExpenseMinor)}</span>
                <span className={netMonthMinor < 0 ? 'warning-text' : ''}>
                  Net: {money(netMonthMinor)}
                </span>
              </div>
            </div>
            <button className="link" onClick={() => setDialog({ kind: 'wallet' })}>+ Add Wallet</button>
          </div>
          <div className="wallet-grid">
            {wallets.map((wallet, index) => (
              <button className={'wallet wallet-' + (index % 4)} key={wallet.id}
                onClick={() => setDialog({ kind: 'wallet', value: wallet })}>
                <span>{wallet.name}<i /></span>
                <strong>{money(balance(wallet, ledger))}</strong>
                <small>{wallet.kind || 'Local wallet'}</small>
              </button>
            ))}
          </div>
          <section className="zone">
            <div className="section-head">
              <h2>Literal Envelopes</h2>
              <button className="link" onClick={() => setDialog({ kind: 'envelope' })}>+ Add Envelope</button>
            </div>
            <div className="envelope-grid">
              {envelopes.map((item) => {
                const spent = safeSum(
                  periodEntries
                    .filter((entry) => entry.kind === 'expense' && entry.category.trim().toLowerCase() === item.name.trim().toLowerCase())
                    .map((entry) => entry.cents),
                );
                const remaining = subtractMinor(item.cents, spent);
                const remainingMinor = remaining.ok ? remaining.data : 0;
                return (
                  <button className="envelope" key={item.id} onClick={() => setDialog({ kind: 'envelope', value: item })}>
                    <span>
                      {item.name}
                      <small className={remainingMinor < 0 ? 'warning-text' : ''}>
                        {money(spent)} / {money(item.cents)}
                      </small>
                    </span>
                    <Meter value={item.cents > 0 ? spent / item.cents : 0} label={item.name + ' spending'} />
                    <small className={remainingMinor < 0 ? 'warning-text' : 'muted'}>
                      {remainingMinor < 0
                        ? `Overspent by ${money(Math.abs(remainingMinor))}`
                        : `${money(remainingMinor)} remaining`}
                    </small>
                  </button>
                );
              })}
            </div>
            {envelopes.length === 0 && <Empty>Set an amount to allocate to a spending category.</Empty>}
          </section>
          <section className="zone">
            <div className="section-head">
              <h2>Signed Ledger Transactions</h2>
              <div className="actions">
                <input aria-label="Ledger month" type="month" value={period} onChange={(event) => { if (event.target.value) setPeriod(event.target.value); }} />
                <select aria-label="Filter transactions" value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)}>
                  <option value="all">All</option>
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                  <option value="transfer">Transfer</option>
                </select>
              </div>
            </div>
            {transactions.length === 0 && <Empty>No matching transactions in {month}.</Empty>}
            {transactions.map((entry) => (
              <button className="data-row ledger-row" key={entry.id} onClick={() => setDialog({ kind: 'entry', value: entry })}>
                <time className="muted mono" dateTime={entry.date}>{shortDate(entry.date)}</time>
                <span>
                  <strong>{entry.title}</strong>
                  <small>{walletName(entry.walletId)}{entry.targetId ? ' → ' + walletName(entry.targetId) : ''} · {entry.category || entry.kind}</small>
                </span>
                <strong className={'mono ' + (entry.kind === 'income' ? 'success' : entry.kind === 'transfer' ? 'accent' : '')}>
                  {entry.kind === 'income' ? '+' : entry.kind === 'expense' ? '−' : ''}{money(entry.cents)}
                </strong>
              </button>
            ))}
          </section>
        </div>
        <aside className="studio-aside">
          <section>
            <div className="section-head"><h2>Savings Goals</h2><button className="link" onClick={() => setDialog({ kind: 'goal' })}>+ Add</button></div>
            {goals.length === 0 && <Empty>No savings goals yet.</Empty>}
            {goals.map((goal) => (
              <button className="goal" key={goal.id} onClick={() => setDialog({ kind: 'goal', value: goal })}>
                <span>{goal.name}<strong>{goal.targetCents > 0 ? Math.round((goal.savedCents / goal.targetCents) * 100) : 0}%</strong></span>
                <Meter value={goal.targetCents > 0 ? goal.savedCents / goal.targetCents : 0} label={goal.name + ' progress'} />
                <small>{money(goal.savedCents)} / {money(goal.targetCents)}</small>
              </button>
            ))}
          </section>
          <section className="zone">
            <div className="section-head"><h2>Upcoming Recurring Bills</h2><button className="link" onClick={() => setDialog({ kind: 'bill' })}>+ Add</button></div>
            {bills.length === 0 && <Empty>No recurring bills yet.</Empty>}
            {[...bills].sort((a, b) => a.date.localeCompare(b.date)).map((bill) => (
              <button className="data-row" key={bill.id} onClick={() => setDialog({ kind: 'bill', value: bill })}>
                <span>{bill.name}<small className={bill.date <= dateKey() ? 'warning-text' : ''}>Due {shortDate(bill.date)}</small></span>
                <strong className="mono">{money(bill.cents)}</strong>
              </button>
            ))}
          </section>
        </aside>
      </div>
      {dialog && <FinanceForm dialog={dialog} finance={finance} busy={busy} run={run} error={error} onClose={() => setDialog(undefined)} />}
    </section>
  );
}
