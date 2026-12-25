import type { MascotParseResult } from './mascotTypes';

const ACTION_START =
  /^(?:add|new|create|log|record|save|remind|set|took|taken|skip|skipped|spent|spend|paid|pay|bought|buy|earned|earn|received|transfer|move|send)\b/;

export function parseMascotQuestion(text: string): MascotParseResult | null {
  const question = text.replace(/[?.!]+$/, '').replace(/’/g, "'").trim();
  if (!question) return null;

  // Named finance entity queries first (most specific)
  const envelope =
    /^(?:how much (?:is )?left in (?:my |the )?|magkano (?:pa )?sa |envelope balance for )(.+?)(?: envelope)?$/.exec(question) ??
    /^(?:my )?(.+) envelope balance$/.exec(question);
  if (envelope) return { kind: 'query_envelope', name: envelope[1] };

  const wallet =
    /^(?:how much (?:money )?(?:is |do i have )?in (?:my |the )?|balance (?:of|in) (?:my |the )?)(.+?)(?: wallet)?$/.exec(question) ??
    /^(?:(?:what'?s|what is|show|check) )?(?:my )?(.+?)(?: wallet)? balance$/.exec(question);
  if (wallet && !/^(?:total|overall|wallet|my|the|available)$/.test(wallet[1].trim())) {
    return { kind: 'query_wallet', name: wallet[1] };
  }

  const spending =
    /^(?:how much did i spend (?:on|for) |magkano ang gastos sa )(.+?)(?: this month)?$/.exec(question);
  if (spending && !/^today$/.test(spending[1].trim())) {
    return { kind: 'query_category_spending', name: spending[1] };
  }

  const goal =
    /^(?:how much (?:more )?do i need for (?:my |the )?|goal progress for |savings goal )(.+?)(?: goal)?$/.exec(question);
  if (goal) return { kind: 'query_goal', name: goal[1] };

  if (ACTION_START.test(question)) return null;

  // Flexible Tasks questions (e.g. "What are the task?", "What are my Tasks due today?")
  if (/\b(tasks?|to-?do|todos|checklist|gawain)\b/.test(question)) {
    const todayOnly = /\b(today'?s?|today|ngayon|for today)\b/.test(question);
    return { kind: 'query_tasks', todayOnly };
  }

  // Flexible Medicine / Dose questions (e.g. "Whats today medicine?", "What dose i can take for todays time?")
  if (/\b(medicine|medicines|meds|medication|medications|doses?|gamot|pills?|tablets?|capsules?)\b/.test(question)) {
    const nextOnly = /\b(next|upcoming|now|right now|can take|can i take|to take|for today'?s? time|what time|susunod)\b/.test(question);
    return { kind: 'query_meds', nextOnly };
  }

  // Flexible Balance questions
  if (/\b(balance|balances|available balance|how much money|magkano pera|my wallets?)\b/.test(question)) {
    return { kind: 'query_balances', raw: question };
  }

  // Flexible Budget overview questions
  if (/\b(budget|envelopes?)\b/.test(question) && !/\d/.test(question)) {
    return { kind: 'query_budget' };
  }

  // Flexible Today's expenses questions
  if (/\b(spent|spend|spending|expenses?|gastos)\b/.test(question) && /\b(today|ngayon)\b/.test(question)) {
    return { kind: 'query_expenses_today' };
  }

  return null;
}
