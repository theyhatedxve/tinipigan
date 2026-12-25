import type { ImageSourcePropType } from 'react-native';

import { triggerHaptic } from '../utils/haptics';
import { formatMinorToMoney } from './moneyMath';
import { FINANCE_MUNI_POSES } from './muniFinanceMessages';

export type FinanceReactionEvent = {
  id: number;
  kind: 'income' | 'expense';
  amountMinor: number;
  currencyCode: string;
  overspent?: boolean;
  title: string;
  text: string;
  hiddenText: string;
  pose: ImageSourcePropType;
  createdAt: number;
};

type ReactionListener = (event: FinanceReactionEvent) => void;

let nextReactionId = 1;
let lastReaction: FinanceReactionEvent | null = null;
const listeners = new Set<ReactionListener>();

export function emitFinanceReaction(input: {
  kind: 'income' | 'expense';
  amountMinor: number;
  currencyCode: string;
  overspent?: boolean;
  lowBalance?: boolean;
  source?: string;
}): FinanceReactionEvent {
  const formatted = formatMinorToMoney(input.amountMinor, input.currencyCode);
  const cleanSource = input.source?.trim();
  const label = cleanSource ? ` (${cleanSource})` : '';

  let title: string;
  let text: string;
  let hiddenText: string;
  let pose: ImageSourcePropType;

  if (input.kind === 'income') {
    title = 'Income logged!';
    pose = input.amountMinor >= 100_000
      ? FINANCE_MUNI_POSES.goalReached
      : FINANCE_MUNI_POSES.saving;
    text = `Nice! Added +${formatted}${label}. Ready to grow your envelopes!`;
    hiddenText = 'Nice! New income logged. Ready to grow your envelopes!';
  } else if (input.overspent) {
    title = 'Over budget!';
    pose = FINANCE_MUNI_POSES.overspent;
    text = `Heads up — that -${formatted}${label} pushed an envelope over budget.`;
    hiddenText = 'Heads up — that expense pushed an envelope over budget.';
  } else if (input.lowBalance) {
    title = 'Low balance!';
    pose = FINANCE_MUNI_POSES.questioning;
    text = `Logged -${formatted}${label} — careful, your available balance is getting low.`;
    hiddenText = 'Expense logged — careful, your available balance is getting low.';
  } else {
    title = 'Expense logged';
    pose = FINANCE_MUNI_POSES.reviewing;
    text = `Got it! Logged -${formatted}${label}. Keeping your spending in check.`;
    hiddenText = 'Got it! Expense logged. Keeping your spending in check.';
  }

  const event: FinanceReactionEvent = {
    id: nextReactionId++,
    kind: input.kind,
    amountMinor: input.amountMinor,
    currencyCode: input.currencyCode,
    overspent: input.overspent || input.lowBalance,
    title,
    text,
    hiddenText,
    pose,
    createdAt: Date.now(),
  };

  lastReaction = event;
  void triggerHaptic(input.overspent || input.lowBalance ? 'warning' : 'success');
  listeners.forEach((listener) => listener(event));
  return event;
}

export function subscribeFinanceReaction(listener: ReactionListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getRecentFinanceReaction(maxAgeMs = 20_000): FinanceReactionEvent | null {
  if (!lastReaction) return null;
  if (Date.now() - lastReaction.createdAt > maxAgeMs) return null;
  return lastReaction;
}
