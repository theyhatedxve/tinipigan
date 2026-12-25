import type { LiteralEnvelopeCard } from './cashflowRepository';
import type { SavingsGoalView } from './goalsRepository';
import { formatMinorToMoney } from './moneyMath';
import type { CurrencyFinanceSummary } from './spendingCalculator';

type FinanceMessageInputs = {
  currency: CurrencyFinanceSummary | null;
  envelopes: readonly LiteralEnvelopeCard[];
  goals: readonly SavingsGoalView[];
  pendingBills: number;
  hideAmounts: boolean;
};

export function buildMuniFinanceMessages({
  currency, envelopes, goals, pendingBills, hideAmounts,
}: FinanceMessageInputs): string[] {
  const messages: string[] = [];
  const overspent = envelopes.find(envelope => envelope.balanceMinor < 0);
  if (overspent) {
    const amount = formatMinorToMoney(-overspent.balanceMinor, overspent.currencyCode);
    messages.push(hideAmounts
      ? 'An envelope is over budget. Check which category needs attention.'
      : `An envelope is over budget by ${amount}. Review that category before spending more.`);
  }

  if (currency && currency.monthExpenseMinor > 0) {
    const { currencyCode, monthIncomeMinor, monthExpenseMinor } = currency;
    if (monthExpenseMinor > monthIncomeMinor) {
      const difference = formatMinorToMoney(monthExpenseMinor - monthIncomeMinor, currencyCode);
      messages.push(hideAmounts
        ? 'Expenses are ahead of logged income this month. Start by reviewing optional spending.'
        : `Expenses are ${difference} ahead of logged income this month. Review optional spending first.`);
    } else {
      const spent = formatMinorToMoney(monthExpenseMinor, currencyCode);
      messages.push(hideAmounts
        ? 'This month’s logged expenses are within your logged income. Keep bills and savings in view.'
        : `You’ve logged ${spent} in expenses this month. Check which categories take the biggest share.`);
    }
  }

  if (pendingBills > 0) {
    messages.push(pendingBills === 1
      ? 'One recurring bill is pending. Set aside enough for it before splitting what’s left.'
      : `You have ${pendingBills} recurring bills pending. Set aside money for them before splitting the rest.`);
  }

  const goal = goals.find(item => item.status === 'active' && item.remainingMinor > 0);
  if (goal) {
    const remaining = formatMinorToMoney(goal.remainingMinor, goal.currencyCode);
    messages.push(hideAmounts
      ? 'You’re working toward a savings goal. Try setting aside a small amount each payday.'
      : `Your next savings goal needs ${remaining} more. Break it into smaller payday deposits.`);
  }

  messages.push(
    'Give money a job when it comes in. Fill your bills and essentials envelopes first.',
    'Try 50% for needs, 30% for wants, and 20% for savings. Adjust the split to fit your bills.',
    'Set a small amount aside each payday. Pick a savings goal so you can track your progress.',
  );
  return messages;
}
