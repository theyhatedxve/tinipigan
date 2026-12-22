// Local hybrid parser implementing MascotEngine (no external network or LLM).
// Supports multi-turn slot filling, fuzzy entity matching, and vault secret redaction.

import { MASCOT_HELP_TEXT } from './mascotConfig';
import {
  parseFinanceIntent,
  pickCategory,
  pickWallet,
} from './mascotFinanceParser';
import {
  extractDueTimestamp,
  extractMoneyMinor,
  extractTimeHHMM,
  formatShortDue,
  normalizeText,
} from './mascotMatch';
import type {
  MascotContextSnapshot,
  MascotEngine,
  MascotParseResult,
  PendingSlotState,
} from './mascotTypes';
import { parseVaultCommand, parseVaultFollowUp } from './mascotVaultParser';

function parsePendingFollowUp(
  raw: string,
  context: MascotContextSnapshot,
  pending: PendingSlotState
): MascotParseResult | null {
  if (pending.intent === 'add_vault_item' && pending.missingSlot === 'secret') {
    return parseVaultFollowUp(raw, pending);
  }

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
      text: 'Log this transaction?',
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

      if (pending) {
        const followUp = parsePendingFollowUp(raw, context, pending);
        if (followUp) return followUp;
      }

      if (/\bvault\b|\bpassword\b/.test(lower)) {
        return parseVaultCommand(raw);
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
        /\b(my tasks|pending tasks|open tasks|tasks due|todo list|to-?do list|what.*tasks)\b/.test(
          lower
        )
      ) {
        return { kind: 'query_tasks' };
      }

      if (
        /\b(meds today|medicine today|my medicine|my meds|pills? left|doses? today|what medicine|what meds)\b/.test(
          lower
        )
      ) {
        return { kind: 'query_meds' };
      }

      if (
        /\b(budget status|remaining budget|budget summary|how'?s my budget|my budget|check budget)\b/.test(
          lower
        )
      ) {
        return { kind: 'query_budget' };
      }

      if (/^(note|add note|save note|jot down)\b/i.test(lower)) {
        const content = raw
          .replace(/^(add note|save note|jot down|note)\s*:?\s*/i, '')
          .trim();
        if (!content) {
          return {
            kind: 'reply',
            intent: 'add_note',
            mood: 'warning',
            text: 'What should I write in the note? Example: "Note: Buy groceries".',
          };
        }
        return {
          kind: 'draft',
          intent: 'add_note',
          mood: 'idle',
          text: 'Save this note?',
          draft: {
            kind: 'add_note',
            title: 'Add Note',
            noteTitle: content.slice(0, 48),
            body: content,
          },
        };
      }

      if (/^(remind|reminder|task|todo|don'?t forget)\b/i.test(lower)) {
        const { dueAt } = extractDueTimestamp(raw);
        const taskTitle = raw
          .replace(/^(remind me to|remind me|remind|reminder|task|todo|don'?t forget to|don'?t forget)\s*:?\s*/i, '')
          .trim()
          .slice(0, 120);
        if (!taskTitle) {
          return {
            kind: 'reply',
            intent: 'remind_task',
            mood: 'warning',
            text: 'Tell me the task, e.g. "Remind me to pay bills tomorrow 9am".',
          };
        }
        return {
          kind: 'draft',
          intent: 'remind_task',
          mood: 'idle',
          text: `Add reminder (${formatShortDue(dueAt)})?`,
          draft: {
            kind: 'remind_task',
            title: 'Add Task Reminder',
            taskTitle,
            dueAt,
            reminderEnabled: dueAt !== null,
          },
        };
      }

      if (/\b(took|taken|skip|skipped|snooze)\b/.test(lower)) {
        const scheduled = context.todayDoses.filter((d) => d.status === 'scheduled');
        const matched =
          scheduled.find((d) => lower.includes(normalizeText(d.medicationName))) ??
          scheduled[0];
        if (!matched) {
          return {
            kind: 'reply',
            intent: 'log_dose',
            mood: 'warning',
            text: 'No scheduled doses left for today. Open Medicine to add or view schedules.',
          };
        }
        const action = /\bskip/.test(lower)
          ? 'skipped'
          : /\bsnooze/.test(lower)
            ? 'snoozed'
            : 'taken';
        return {
          kind: 'draft',
          intent: 'log_dose',
          mood: 'idle',
          text: `Mark ${matched.medicationName} as ${action}?`,
          draft: {
            kind: 'log_dose',
            title: 'Track Medicine Dose',
            occurrenceId: matched.occurrenceId,
            medicationName: matched.medicationName,
            doseLabel: matched.doseLabel,
            action,
          },
        };
      }

      if (/\b(add|track|new)\s+(medicine|med|medication|pill|vitamin)\b/.test(lower)) {
        const timeHHMM = extractTimeHHMM(raw);
        const displayName = raw
          .replace(/\b(add|track|new)\s+(medicine|med|medication|pill|vitamin)\b/i, '')
          .replace(/\b\d{1,2}(?::\d{2})?\s*(?:am|pm)\b/gi, '')
          .replace(/\b(at|daily|every day)\b/gi, '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 80);
        if (!displayName) {
          return {
            kind: 'reply',
            intent: 'add_medicine',
            mood: 'warning',
            text: 'Include a medicine name, e.g. "Add medicine Vitamin C 8am".',
          };
        }
        return {
          kind: 'draft',
          intent: 'add_medicine',
          mood: 'idle',
          text: `Add ${displayName} at ${timeHHMM}?`,
          draft: {
            kind: 'add_medicine',
            title: 'Add Medicine',
            displayName,
            doseLabel: '1 tablet',
            timeHHMM,
            stockUnits: 10,
          },
        };
      }

      const financeResult = parseFinanceIntent(raw, lower, context);
      if (financeResult) return financeResult;

      return {
        kind: 'reply',
        intent: 'unknown',
        mood: 'warning',
        text: 'Not sure what you meant. Type "help" for examples.',
      };
    },
  };
}
