import { useState } from 'react';
import { dateKey, localDate, money, type Entry } from '../data/studio';

const ranges = [['1M', 1], ['3M', 3], ['6M', 6], ['1Y', 12]] as const;

export function BalanceChart({ entries }: { entries: Entry[] }) {
  const [months, setMonths] = useState(6);
  const [active, setActive] = useState<number>();
  const now = new Date();
  const periods = Array.from({ length: months }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - months + 1 + index, 1, 12);
    const key = dateKey(date).slice(0, 7);
    const matching = entries.filter((entry) => entry.date.startsWith(key));
    return { key, income: matching.filter((entry) => entry.kind === 'income').reduce((sum, entry) => sum + entry.cents, 0),
      expense: matching.filter((entry) => entry.kind === 'expense').reduce((sum, entry) => sum + entry.cents, 0) };
  });
  const max = Math.max(10000, ...periods.flatMap(({ income, expense }) => [income, expense]));
  const scale = Math.ceil(max / 10000) * 10000;
  const x = (index: number) => 48 + index * 716 / Math.max(1, months - 1);
  const y = (cents: number) => 170 - cents / scale * 148;
  const path = (key: 'income' | 'expense') => {
    if (periods.length === 1) return 'M 48 ' + y(periods[0][key]) + ' L 764 ' + y(periods[0][key]);
    return periods.map((period, index) => (index ? 'L ' : 'M ') + x(index) + ' ' + y(period[key])).join(' ');
  };
  const lastX = periods.length === 1 ? 764 : x(periods.length - 1);
  const selected = active === undefined ? undefined : periods[active];
  return <div className="balance-chart">
    <div className="chart-controls segments" aria-label="Chart range">{ranges.map(([label, count]) =>
      <button key={label} aria-pressed={months === count} onClick={() => { setMonths(count); setActive(undefined); }}>{label}</button>)}</div>
    <svg viewBox="0 0 780 196" role="img" aria-label="Monthly income and expense trends">
      <title>Income and expenses over {months} months</title>
      {[0, 1, 2, 3].map((step) => {
        const amount = Math.round(scale * step / 3);
        return <g key={step}><path className="chart-gridline" d={'M 48 ' + y(amount) + ' H 771'} />
          <text x="0" y={y(amount) + 4}>{amount >= 100000 ? '₱' + Math.round(amount / 100000) + 'k' : '₱' + Math.round(amount / 100)}</text></g>;
      })}
      <path className="chart-fill" d={path('income') + ' L ' + lastX + ' 170 H 48 Z'} />
      <path className="chart-income" d={path('income')} /><path className="chart-expense" d={path('expense')} />
      {periods.map((period, index) => <text key={period.key} x={periods.length === 1 ? 390 : x(index)}
        y="191" textAnchor="middle">{localDate(period.key + '-01').toLocaleDateString('en-PH', { month: 'short' })}</text>)}
      {selected && active !== undefined && <circle className="chart-point" cx={periods.length === 1 ? 390 : x(active)} cy={y(selected.income)} r="4" />}
    </svg>
    <div className="chart-months" style={{ gridTemplateColumns: 'repeat(' + months + ',1fr)' }}>
      {periods.map((period, index) => <button key={period.key} type="button"
        aria-label={period.key + ': income ' + money(period.income) + ', expenses ' + money(period.expense)}
        onFocus={() => setActive(index)} onMouseEnter={() => setActive(index)} onMouseLeave={() => setActive(undefined)}
        onBlur={() => setActive(undefined)} />)}
    </div>
    {selected && <div className="chart-tooltip">In {money(selected.income)} · Out {money(selected.expense)}</div>}
  </div>;
}
