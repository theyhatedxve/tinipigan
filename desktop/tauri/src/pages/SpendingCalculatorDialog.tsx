import { formatMinorToMoney, parseMoneyInputToMinor, subtractMinor, sumMinor } from '@mobile-logic/finance/moneyMath';
import { computeSpendingPreview, remainingDaysInMonth } from '@mobile-logic/finance/spendingCalculator';
import { useMemo, useState } from 'react';
import { StudioDialog } from '../components/StudioUI';
import { balance, dateKey, type Finance } from '../data/studio';

export function SpendingCalculatorDialog({
  finance,
  onClose,
}: {
  finance: Finance;
  onClose: () => void;
}) {
  const [walletId, setWalletId] = useState(finance.wallets[0]?.id ?? '');
  const [envelopeId, setEnvelopeId] = useState('');
  const [plannedInput, setPlannedInput] = useState('');
  const [days, setDays] = useState(() => remainingDaysInMonth());

  const period = dateKey().slice(0, 7);
  const selectedWallet = finance.wallets.find((item) => item.id === walletId);
  const walletBalanceMinor = selectedWallet ? balance(selectedWallet, finance.ledger) : 0;

  const selectedEnvelope = finance.envelopes.find((item) => item.id === envelopeId);
  const envelopeRemainingMinor = useMemo(() => {
    if (!selectedEnvelope) return null;
    const spent = finance.ledger.filter(
      (entry) =>
        entry.date.startsWith(period) &&
        entry.kind === 'expense' &&
        entry.category.trim().toLowerCase() === selectedEnvelope.name.trim().toLowerCase(),
    );
    const totalSpent = sumMinor(spent.map((entry) => entry.cents));
    const spentMinor = totalSpent.ok ? totalSpent.data : 0;
    const remaining = subtractMinor(selectedEnvelope.cents, spentMinor);
    return remaining.ok ? remaining.data : 0;
  }, [finance.ledger, period, selectedEnvelope]);

  const parsedSpend = plannedInput.trim()
    ? parseMoneyInputToMinor(plannedInput, false, 'PHP')
    : { ok: true as const, data: 0 };

  const preview = useMemo(() => {
    if (!parsedSpend.ok) return null;
    const result = computeSpendingPreview({
      currencyCode: 'PHP',
      plannedSpendMinor: parsedSpend.data,
      walletBalanceMinor,
      envelopeRemainingMinor,
      remainingDays: Math.max(1, Math.trunc(days || 1)),
    });
    return result.ok ? result.data : null;
  }, [days, envelopeRemainingMinor, parsedSpend, walletBalanceMinor]);

  return (
    <StudioDialog title="Spending calculator" busy={false} onClose={onClose}>
      <div className="fields">
        <label>
          Wallet
          <select value={walletId} onChange={(event) => setWalletId(event.target.value)}>
            {finance.wallets.length === 0 && <option value="">No wallets yet</option>}
            {finance.wallets.map((wallet) => (
              <option key={wallet.id} value={wallet.id}>
                {wallet.name} ({formatMinorToMoney(balance(wallet, finance.ledger), 'PHP')})
              </option>
            ))}
          </select>
        </label>

        <label>
          Envelope (optional)
          <select value={envelopeId} onChange={(event) => setEnvelopeId(event.target.value)}>
            <option value="">No envelope</option>
            {finance.envelopes.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </label>

        <label>
          Planned spend (₱)
          <input
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            value={plannedInput}
            onChange={(event) => setPlannedInput(event.target.value)}
          />
        </label>

        <label>
          Days remaining
          <input
            type="number"
            min="1"
            max="365"
            value={days || ''}
            onChange={(event) => setDays(Number(event.target.value))}
          />
        </label>

        {!parsedSpend.ok && <p className="error" role="alert">{parsedSpend.error}</p>}

        {preview && (
          <dl className="summary-list">
            <div>
              <dt>Wallet after spend</dt>
              <dd>{formatMinorToMoney(preview.walletAfterMinor, 'PHP')}</dd>
            </div>
            {preview.envelopeAfterMinor !== null && (
              <div>
                <dt>Envelope after spend</dt>
                <dd className={preview.willOverspendEnvelope ? 'warning-text' : ''}>
                  {formatMinorToMoney(preview.envelopeAfterMinor, 'PHP')}
                  {preview.willOverspendEnvelope
                    ? ` (short ${formatMinorToMoney(preview.envelopeShortfallMinor, 'PHP')})`
                    : ''}
                </dd>
              </div>
            )}
            <div>
              <dt>Safe daily allowance ({preview.remainingDays}d)</dt>
              <dd className="success">{formatMinorToMoney(preview.dailyAllowanceMinor, 'PHP')}/day</dd>
            </div>
          </dl>
        )}
      </div>
    </StudioDialog>
  );
}
