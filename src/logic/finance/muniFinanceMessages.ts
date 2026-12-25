import type { ImageSourcePropType } from 'react-native';

import type { LiteralEnvelopeCard } from './cashflowRepository';
import type { SavingsGoalView } from './goalsRepository';
import { formatMinorToMoney } from './moneyMath';
import type { CurrencyFinanceSummary } from './spendingCalculator';

export const FINANCE_MUNI_POSES = {
  advice: require('../../../assets/Mascot/finance-poses/giving-budget-advice.png') as ImageSourcePropType,
  goalReached: require('../../../assets/Mascot/finance-poses/happy-goal-reached.png') as ImageSourcePropType,
  questioning: require('../../../assets/Mascot/finance-poses/questioning-transaction.png') as ImageSourcePropType,
  reviewing: require('../../../assets/Mascot/finance-poses/reviewing-expenses.png') as ImageSourcePropType,
  overspent: require('../../../assets/Mascot/finance-poses/sad-overspent.png') as ImageSourcePropType,
  saving: require('../../../assets/Mascot/finance-poses/saving-coin.png') as ImageSourcePropType,
} as const;

export type MuniFinanceQuote = {
  text: string;
  pose: ImageSourcePropType;
};

type FinanceMessageInputs = {
  currency: CurrencyFinanceSummary | null;
  currencyCode: string;
  availableBalanceMinor: number;
  hasAccountsOrEnvelopes: boolean;
  envelopes: readonly LiteralEnvelopeCard[];
  goals: readonly SavingsGoalView[];
  pendingBills: number;
  hideAmounts: boolean;
};

const LOW_BALANCE_FLOOR: Record<string, number> = {
  PHP: 50_000, // ₱500.00
  JPY: 5_000,
  KRW: 50_000,
  VND: 200_000,
};

export function getLowBalanceThreshold(
  currencyCode: string,
  monthIncomeMinor = 0,
): number {
  const floor = LOW_BALANCE_FLOOR[currencyCode] ?? 5_000;
  if (monthIncomeMinor > 0) {
    return Math.max(floor, Math.round(monthIncomeMinor * 0.15));
  }
  return floor;
}

export function buildMuniFinanceMessages({
  currency,
  currencyCode,
  availableBalanceMinor,
  hasAccountsOrEnvelopes,
  envelopes,
  goals,
  pendingBills,
  hideAmounts,
}: FinanceMessageInputs): MuniFinanceQuote[] {
  const messages: MuniFinanceQuote[] = [];
  const monthIncomeMinor = currency?.monthIncomeMinor ?? 0;
  const lowThreshold = getLowBalanceThreshold(currencyCode, monthIncomeMinor);
  let isBalanceAlert = false;

  // Priority 3: Available balance is negative, zero, or low
  if (availableBalanceMinor < 0) {
    isBalanceAlert = true;
    const deficit = formatMinorToMoney(-availableBalanceMinor, currencyCode);
    messages.push({
      pose: FINANCE_MUNI_POSES.overspent,
      text: hideAmounts
        ? 'Your available balance is in the negative. Pause optional spending and review your expenses.'
        : `Your available balance is -${deficit}. Pause optional spending and review your expenses.`,
    });
  } else if (availableBalanceMinor === 0 && hasAccountsOrEnvelopes) {
    isBalanceAlert = true;
    messages.push({
      pose: FINANCE_MUNI_POSES.overspent,
      text: 'Your available balance is at zero. Hold off on new spending until your next income arrives.',
    });
  } else if (availableBalanceMinor > 0 && availableBalanceMinor <= lowThreshold) {
    isBalanceAlert = true;
    const left = formatMinorToMoney(availableBalanceMinor, currencyCode);
    messages.push({
      pose: FINANCE_MUNI_POSES.questioning,
      text: hideAmounts
        ? 'Your available balance is running low. Stick to essentials until your next payday.'
        : `Careful — only ${left} left in your available balance. Stick to essentials for now.`,
    });
  }

  // Priority 4: Advice for limiting spending
  const overspent = envelopes.find(envelope => envelope.balanceMinor < 0);
  if (overspent) {
    const amount = formatMinorToMoney(-overspent.balanceMinor, overspent.currencyCode);
    messages.push({
      pose: FINANCE_MUNI_POSES.overspent,
      text: hideAmounts
        ? 'An envelope is over budget. Limit spending in that category before adding more.'
        : `An envelope is over budget by ${amount}. Cap spending in that category for now.`,
    });
  }

  if (currency && currency.monthExpenseMinor > 0 && currency.monthExpenseMinor > currency.monthIncomeMinor) {
    const difference = formatMinorToMoney(
      currency.monthExpenseMinor - currency.monthIncomeMinor,
      currency.currencyCode,
    );
    messages.push({
      pose: FINANCE_MUNI_POSES.advice,
      text: hideAmounts
        ? 'Expenses are ahead of income this month. Cut back on wants and set a daily spending limit.'
        : `Expenses are ${difference} ahead of income. Limit optional spending and set a strict daily cap.`,
    });
  } else {
    messages.push({
      pose: FINANCE_MUNI_POSES.advice,
      text: isBalanceAlert
        ? 'Limit spending to essentials only — pause non-urgent buys until your balance recovers.'
        : 'Set a daily spending limit and pause impulse buys to keep your balance healthy.',
    });
  }

  // When balance is low, stay focused on low-balance alert + spending-limit advice
  if (isBalanceAlert) {
    return messages;
  }

  if (currency && currency.monthExpenseMinor > 0) {
    const spent = formatMinorToMoney(currency.monthExpenseMinor, currency.currencyCode);
    messages.push({
      pose: FINANCE_MUNI_POSES.reviewing,
      text: hideAmounts
        ? 'This month’s logged expenses are within your logged income. Keep bills and savings in view.'
        : `You’ve logged ${spent} in expenses this month. Check which categories take the biggest share.`,
    });
  }

  if (pendingBills > 0) {
    messages.push({
      pose: FINANCE_MUNI_POSES.questioning,
      text: pendingBills === 1
        ? 'One recurring bill is pending. Set aside enough for it before splitting what’s left.'
        : `You have ${pendingBills} recurring bills pending. Set aside money for them before splitting the rest.`,
    });
  }

  const reachedGoal = goals.find(item => item.status === 'completed' || item.remainingMinor <= 0);
  if (reachedGoal) {
    messages.push({
      pose: FINANCE_MUNI_POSES.goalReached,
      text: `You reached your “${reachedGoal.name}” savings goal! Celebrate the milestone and plan your next target.`,
    });
  }

  const goal = goals.find(item => item.status === 'active' && item.remainingMinor > 0);
  if (goal) {
    const remaining = formatMinorToMoney(goal.remainingMinor, goal.currencyCode);
    messages.push({
      pose: FINANCE_MUNI_POSES.saving,
      text: hideAmounts
        ? 'You’re working toward a savings goal. Try setting aside a small amount each payday.'
        : `Your next savings goal needs ${remaining} more. Break it into smaller payday deposits.`,
    });
  }

  messages.push(
    {
      pose: FINANCE_MUNI_POSES.advice,
      text: 'Give money a job when it comes in. Fill your bills and essentials envelopes first.',
    },
    {
      pose: FINANCE_MUNI_POSES.advice,
      text: 'Try 50% for needs, 30% for wants, and 20% for savings. Adjust the split to fit your bills.',
    },
    {
      pose: FINANCE_MUNI_POSES.saving,
      text: 'Set a small amount aside each payday. Pick a savings goal so you can track your progress.',
    },
  );
  return messages;
}
