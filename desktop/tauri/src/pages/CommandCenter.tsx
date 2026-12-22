import { useEffect, useState } from 'react';
import { BalanceChart } from './BalanceChart';
import { DesignIcon, Empty, PageBar, ThemeIcon } from '../components/StudioUI';
import { balance, changeStudio, dateKey, money, scheduled, shortDate } from '../data/studio';
import { workspace, type Workspace } from '../data/workspace';
import type { Tab } from '../components/Navigation';
import type { EditorProps } from '../components/useDraft';

const clocks = [['Manila', 'Asia/Manila'], ['Tokyo', 'Asia/Tokyo'], ['San Francisco', 'America/Los_Angeles']] as const;
const walletColors = ['#ea591f', '#a90b18', '#1c84fc', '#0ea778', '#186b3b'];

export function CommandCenter({ data, busy, run, onGo, backup, quick, idle, lastBackup }: Pick<EditorProps, 'busy' | 'run'> & {
  data: Workspace; onGo: (page: Tab, id?: string) => void; backup: () => void; quick: () => void; idle: number; lastBackup: string;
}) {
  const [filter, setFilter] = useState('All');
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);
  const today = dateKey(now);
  const ledger = data.studio.finance.ledger;
  const wallets = data.studio.finance.wallets;
  const monthly = ledger.filter((record) => record.date.startsWith(today.slice(0, 7)));
  const income = monthly.filter((record) => record.kind === 'income').reduce((sum, record) => sum + record.cents, 0);
  const spent = monthly.filter((record) => record.kind === 'expense').reduce((sum, record) => sum + record.cents, 0);
  const tasks = data.tasks.filter((task) => !task.completed).sort((a, b) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999'));
  const overdue = tasks.filter((task) => task.dueDate && task.dueDate < today);
  const doses = scheduled(data.studio, today).filter((slot) => !slot.dose);
  const pinned = data.vault.filter((entry) => data.studio.pins.includes(entry.id));
  const total = wallets.reduce((sum, wallet) => sum + balance(wallet, ledger), 0);
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening';

  return <section className="studio command">
    <PageBar title={<>{greeting}<span className="page-date">{now.toLocaleDateString('en-PH', { dateStyle: 'full' })}</span></>}>
      {overdue.length > 0 && <button className="badge warning" onClick={() => onGo('Tasks', overdue[0].id)}>
        {overdue.length} overdue · {overdue[0].title}</button>}
      <button className="primary" onClick={quick}><DesignIcon name="light-plus" /> Quick Capture</button>
    </PageBar>
    <div className="studio-grid">
      <div className="studio-main">
        <div className="balance-head"><strong className="balance">{money(total)}</strong><span className={'badge ' + (income >= spent ? 'success' : 'danger')}>
          {income >= spent ? '+' : ''}{money(income - spent)} net</span></div>
        <div className="balance-details mono"><span className="success">Income {money(income)}</span><span>Spent {money(spent)}</span>
          {income > 0 && <span className="accent">Savings rate {Math.round((income - spent) / income * 100)}%</span>}</div>
        <BalanceChart entries={ledger} />
        {wallets.length > 0 ? <>
          <div className="wallet-strip" aria-hidden="true">{wallets.map((wallet, index) =>
            <i key={wallet.id} style={{ background: walletColors[index % walletColors.length], flexGrow: Math.max(0, balance(wallet, ledger)) + 1 }} />)}</div>
          <div className="wallet-legend">{wallets.map((wallet, index) => <button className="link" key={wallet.id} onClick={() => onGo('Budget')}>
            <i style={{ background: walletColors[index % walletColors.length] }} />{wallet.name} <b>{money(balance(wallet, ledger))}</b>
          </button>)}</div>
        </> : <button className="link" onClick={() => onGo('Budget')}>Add a wallet to start tracking balances →</button>}
        <section className="zone">
          <div className="section-head"><div className="actions"><h2>Focus Queue · Today</h2>
            <div className="filters">{['All', 'Medicine', 'Tasks'].map((name) => <button key={name} aria-pressed={filter === name} onClick={() => setFilter(name)}>
              {name} ({name === 'All' ? doses.length + tasks.length : name === 'Medicine' ? doses.length : tasks.length})
            </button>)}</div></div>
            <button className="link" onClick={() => onGo('Calendar')}>View Calendar →</button>
          </div>
          {filter !== 'Tasks' && doses.slice(0, 5).map(({ med, date, time }) => <div className="data-row schedule-row" key={med.id + time}>
            <span className="tile-icon"><ThemeIcon name="pill1" /></span><span className="grow"><strong>{med.name}</strong><small>{med.stock} {med.unit} in stock</small></span>
            <time className="mono">{time}</time><button className="primary" disabled={busy}
              onClick={() => run(() => changeStudio({ type: 'dose', value: { medicationId: med.id, date, time } }))}>Mark Taken</button>
          </div>)}
          {filter !== 'Medicine' && tasks.slice(0, 5).map((task) => <div className="data-row schedule-row" key={task.id}>
            <button className="task-check" aria-label={'Complete ' + task.title} disabled={busy}
              onClick={() => run(() => workspace.saveTask({ ...task, completed: true }))} />
            <span className="grow"><strong>{task.title}</strong><small>{task.description}</small></span>
            <small className="mono">{task.dueDate ? shortDate(task.dueDate) : 'Anytime'}</small>
            <button onClick={() => onGo('Tasks', task.id)}>Open Task</button>
          </div>)}
          {(filter === 'Medicine' ? doses.length === 0 : filter === 'Tasks' ? tasks.length === 0 : doses.length + tasks.length === 0) &&
            <Empty>Your queue is clear.</Empty>}
        </section>
      </div>
      <aside className="studio-aside">
        <section><div className="section-head"><h2>Pinned Vault Logins</h2><small className="mono muted">×{pinned.length}</small></div>
          {pinned.length === 0 ? <Empty>Pin a login in Encrypted Vault to keep it here.</Empty> : pinned.slice(0, 4).map((entry) =>
            <button className="summary-box pinned" key={entry.id} onClick={() => onGo('Vault', entry.id)}>
              <b>{entry.title.slice(0, 2).toUpperCase()}</b><span>{entry.title}<small>{entry.username}</small></span>
            </button>)}
        </section>
        <section className="zone"><h2><ThemeIcon name="clock" /> World Clocks</h2>
          <dl className="summary-list">{clocks.map(([city, zone]) => <div key={zone}><dt>{city}<small>{zone}</small></dt>
            <dd>{now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: zone })}</dd></div>)}</dl>
        </section>
        <section className="zone"><h2>Local Protection</h2>
          <dl className="summary-list"><div><dt>Database</dt><dd>SQLCipher AES-256</dd></div>
            <div><dt>Auto-lock</dt><dd>{idle ? idle + ' min idle' : 'Manual'}</dd></div>
            <div><dt>Last backup</dt><dd>{lastBackup || 'No export yet'}</dd></div></dl>
          <button className="wide" disabled={busy} onClick={backup}>Create Encrypted Backup</button>
        </section>
      </aside>
    </div>
  </section>;
}
