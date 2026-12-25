// Local hybrid parser implementing MascotEngine (no external network or LLM).
// Supports multi-turn slot filling and local record lookups.

import { MASCOT_HELP_TEXT } from './mascotConfig';
import {
  parseFinanceIntent,
  pickCategory,
  pickWallet,
} from './mascotFinanceParser';
import {
  extractDueTimestamp,
  extractMoneyMinor,
  formatShortDue,
  normalizeText,
} from './mascotMatch';
import { parseMascotQuestion } from './mascotQuestionParser';
import {
  MUNI_FRIENDLY_FALLBACK,
  parseConversationalReply,
} from './mascotReplies';
import type {
  MascotContextSnapshot,
  MascotEngine,
  MascotParseResult,
  PendingSlotState,
} from './mascotTypes';
export function isPrivateMascotInput(text: string): boolean {
  return /\b(vault|passwords?|passcode|pin|secrets?|token|credentials?|logins?)\b|\b(pass|pw)\s*[:=]/i.test(text);
}

function parsePendingFollowUp(
  raw: string,
  context: MascotContextSnapshot,
  pending: PendingSlotState
): MascotParseResult | null {
  if (
    (pending.intent === 'log_expense' || pending.intent === 'log_income') &&
    pending.missingSlot === 'amount'
  ) {
    const money = extractMoneyMinor(raw, context.currencyCode);
    if (!money) return null;
    const memo = String(pending.partial.memo ?? 'Logged via assistant');
    const wallet = pickWallet(raw, context);
    const categoryKind = pending.intent === 'log_expense' ? 'expense' : 'income';
    const category = pickCategory(memo, categoryKind, context);
    if (!wallet || !category) return null;
    return {
      kind: 'draft',
      intent: pending.intent,
      mood: 'idle',
      text:
        pending.intent === 'log_expense'
          ? 'Got it! Ready to log this expense?'
          : 'Nice! Ready to log this income?',
      draft: {
        kind: pending.intent,
        title: pending.intent === 'log_expense' ? 'Log Expense' : 'Log Income',
        amountMinor: money.amountMinor,
        currencyCode: wallet.currencyCode,
        accountId: wallet.id,
        accountName: wallet.name,
        categoryId: category.id,
        categoryName: category.name,
        memo,
      },
    };
  }

  return null;
}

export function createHybridMascotEngine(): MascotEngine {
  return {
    id: 'hybrid-local-v1',
    parse(input, context, pending) {
      const raw = input.trim();
      const lower = normalizeText(raw);
      if (!raw || /^(help|what can you do|\?)$/.test(lower)) {
        return { kind: 'reply', intent: 'help', mood: 'idle', text: MASCOT_HELP_TEXT };
      }

      if (isPrivateMascotInput(raw) || /^(note|add note|save note|jot down)\b/i.test(lower)) {
        return {
          kind: 'reply',
          intent: 'unknown',
          mood: 'warning',
          text: 'I can help with Finance, Tasks, and Medicine. Type "help" for examples.',
        };
      }

      const conversational = parseConversationalReply(lower);
      if (conversational) return conversational;

      const question = parseMascotQuestion(lower);
      if (question) return question;

      if (pending && /^\s*(?:(?:php|usd|eur|gbp|jpy|[₱$€£¥])\s*)?\d/i.test(raw)) {
        const followUp = parsePendingFollowUp(raw, context, pending);
        if (followUp) return followUp;
      }

      if (
        /\b(my balance|wallet balance|total balance|how much money|check balance|balance of)\b/.test(
          lower
        ) ||
        /\bbalance\b\??$/.test(lower)
      ) {
        return { kind: 'query_balances', raw };
      }

      if (
        /\b(budget status|remaining budget|budget summary|how'?s my budget|my budget|check budget)\b/.test(
          lower
        )
      ) {
        return { kind: 'query_budget' };
      }

      if (/^(add task|new task|remind|reminder|task|todo|don'?t forget)\b/i.test(lower)) {
        const { dueAt } = extractDueTimestamp(raw);
        const taskTitle = raw
          .replace(/^(add task|new task|remind me to|remind me|remind|reminder|task|todo|don'?t forget to|don'?t forget)\s*:?\s*/i, '')
          .trim()
          .slice(0, 120);
        if (!taskTitle) {
          return {
            kind: 'reply',
            intent: 'remind_task',
            mood: 'warning',
            text: 'Tell me the task, e.g. "Add task: Pay bills tomorrow 9am".',
          };
        }
        return {
          kind: 'draft',
          intent: 'remind_task',
          mood: 'idle',
          text: `Got it! Add this task reminder (${formatShortDue(dueAt)})?`,
          draft: {
            kind: 'remind_task',
            title: 'Add Task Reminder',
            taskTitle,
            dueAt,
            reminderEnabled: dueAt !== null,
          },
        };
      }

      const financeResult = parseFinanceIntent(raw, lower, context);
      if (financeResult) return financeResult;

      return {
        kind: 'reply',
        intent: 'unknown',
        mood: 'idle',
        text: MUNI_FRIENDLY_FALLBACK,
      };
    },
  };
}
