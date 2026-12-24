import type { MascotParseResult } from './mascotTypes';

export function parseMascotQuestion(text: string): MascotParseResult | null {
  const question = text.replace(/[?.!]+$/, '').replace(/’/g, "'");
  if (/^(?:(?:what's|what is|show|check) )?(?:my )?(?:(?:total|wallet|overall) )?balance$/.test(question)) {
    return { kind: 'query_balances', raw: '' };
  }

  const envelope =
    /^(?:how much (?:is )?left in (?:my |the )?|magkano (?:pa )?sa |envelope balance for )(.+?)(?: envelope)?$/.exec(question) ??
    /^(?:my )?(.+) envelope balance$/.exec(question);
  if (envelope) return { kind: 'query_envelope', name: envelope[1] };

  const wallet =
    /^(?:how much (?:money )?(?:is |do i have )?in (?:my |the )?|balance (?:of|in) (?:my |the )?)(.+?)(?: wallet)?$/.exec(question) ??
    /^(?:(?:what's|what is|show|check) )?(?:my )?(.+?)(?: wallet)? balance$/.exec(question);
  if (wallet) return { kind: 'query_wallet', name: wallet[1] };

  const spending =
    /^(?:how much did i spend (?:on|for) |magkano ang gastos sa )(.+) this month$/.exec(question);
  if (spending) return { kind: 'query_category_spending', name: spending[1] };

  const goal =
    /^(?:how much (?:more )?do i need for (?:my |the )?|goal progress for |savings goal )(.+?)(?: goal)?$/.exec(question);
  if (goal) return { kind: 'query_goal', name: goal[1] };

  if (/^(?:tasks due today|what tasks are due today|what do i need to do today|anong tasks ko ngayon)$/.test(question)) {
    return { kind: 'query_tasks', todayOnly: true };
  }
  if (/^(?:pending tasks|open tasks|show (?:my )?tasks|what are my (?:pending )?tasks|what tasks are pending)$/.test(question)) {
    return { kind: 'query_tasks', todayOnly: false };
  }
  if (/^(?:what is my next dose|what's my next dose|next dose|next medicine|anong susunod kong gamot)$/.test(question)) {
    return { kind: 'query_meds', nextOnly: true };
  }
  if (/^(?:today's medicine|today's doses|meds today|medicine today|what (?:medicine|meds|doses) (?:do i have |are scheduled )?today|anong gamot ko ngayon)$/.test(question)) {
    return { kind: 'query_meds', nextOnly: false };
  }
  return null;
}
