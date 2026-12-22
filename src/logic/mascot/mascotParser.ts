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
  redactVaultText,
} from './mascotMatch';
import type {
  MascotContextSnapshot,
  MascotEngine,
  MascotParseResult,
  PendingSlotState,
} from './mascotTypes';

function parseVaultCommand(raw: string): MascotParseResult {
  const body = raw
    .replace(/^(add|save|store)\s+(to\s+)?vault\s*:?\s*/i, '')
    .trim();
  const userMatch = /(?:user|username|email|login)\s*(?:is|:|=)\s*(\S+)/i.exec(body);
  const passMatch = /(?:password|pass|pw|secret|pin|token)\s*(?:is|:|=)\s*(\S+)/i.exec(body);
  const entryTitle = body
    .replace(/(?:user|username|email|login|password|pass|pw|secret|pin|token)\s*(?:is|:|=)\s*\S+/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);

  if (!entryTitle) {
    return {
      kind: 'reply',
      intent: 'add_vault_item',
      mood: 'warning',
      text: 'Include a name for the vault entry, e.g. "Save to vault Gmail user: me pass: mypass".',
    };
  }
  if (!passMatch?.[1]) {
    return {
      kind: 'reply',
      intent: 'add_vault_item',
      mood: 'warning',
      text: `Ready to save "${entryTitle}" in your Vault. Reply with "pass: <secret>" (redacted from chat).`,
      pendingSlot: {
        intent: 'add_vault_item',
        partial: { entryTitle, username: userMatch?.[1] },
        missingSlot: 'secret',
      },
    };
  }

  return {
    kind: 'draft',
    intent: 'add_vault_item',
    mood: 'idle',
    redactedUserText: redactVaultText(raw),
    text: 'Confirm adding this encrypted Vault item (secret hidden from chat):',
    draft: {
      kind: 'add_vault_item',
      title: 'Add to Vault',
      itemType: 'login',
      entryTitle,
      username: userMatch?.[1],
      secret: passMatch[1],
    },
  };
}

function parsePendingFollowUp(
  raw: string,
  context: MascotContextSnapshot,
  pending: PendingSlotState
): MascotParseResult | null {
  if (pending.intent === 'add_vault_item' && pending.missingSlot === 'secret') {
    const passMatch = /(?:password|pass|pw|secret|pin|token)?\s*(?:is|:|=)?\s*(\S+)/i.exec(
      raw.trim()
    );
    const entryTitle = String(pending.partial.entryTitle ?? '').trim();
    if (!passMatch?.[1] || !entryTitle) return null;
    return {
      kind: 'draft',
      intent: 'add_vault_item',
      mood: 'idle',
      redactedUserText: 'pass: [redacted]',
      text: 'Confirm adding this encrypted Vault item (secret hidden from chat):',
      draft: {
        kind: 'add_vault_item',
        title: 'Add to Vault',
        itemType: 'login',
        entryTitle,
        username: pending.partial.username
          ? String(pending.partial.username)
          : undefined,
        secret: passMatch[1],
      },
    };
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
      text: 'Ready to save this transaction:',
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
          text: 'Confirm saving this note:',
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
          text: `Confirm task reminder (${formatShortDue(dueAt)}):`,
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
          text: `Confirm marking ${matched.medicationName} as ${action}:`,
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
          text: `Confirm adding ${displayName} at ${timeHHMM}:`,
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
        text: `I did not quite catch that. Type "help" for examples.\n\n${MASCOT_HELP_TEXT}`,
      };
    },
  };
}
