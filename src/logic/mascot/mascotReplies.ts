// Warm, conversational local replies for greetings, gratitude, and spending tips.

import type { MascotParseResult } from './mascotTypes';

const SPENDING_TIPS = [
  'Try a quick 24-hour rule before buying non-essentials — if you still need it tomorrow, check your envelope first!',
  'Set a small daily spending cap for wants and log each purchase right away so nothing sneaks up on your balance.',
  'Fill your bills and essentials envelopes first on payday, then treat whatever is left as your safe-to-spend limit.',
];

export function parseConversationalReply(lower: string): MascotParseResult | null {
  if (/^(hi|hello|hey|yo|hiya|good\s*(morning|afternoon|evening)|kumusta|kamusta)\b/.test(lower)) {
    const hour = new Date().getHours();
    const greeting =
      hour < 12 ? 'Good morning!' : hour < 18 ? 'Good afternoon!' : 'Good evening!';
    return {
      kind: 'reply',
      intent: 'help',
      mood: 'happy',
      text: `${greeting} I'm Muni. Tell me an expense or income to log, check your balance, or ask for today's tasks & meds!`,
    };
  }

  if (/\b(how are you|how's it going|what's up|whats up)\b/.test(lower)) {
    return {
      kind: 'reply',
      intent: 'help',
      mood: 'happy',
      text: "Doing great and ready to help! Want to check your balance, log a purchase, or see what's due today?",
    };
  }

  if (/^(thanks|thank you|thx|ty|salamat|appreciate it|nice|awesome|great|cool)\b/.test(lower)) {
    return {
      kind: 'reply',
      intent: 'help',
      mood: 'happy',
      text: "You're welcome! I'm always right here whenever you need to track spending or check your day.",
    };
  }

  if (
    /\b(tip|tips|advice|save money|limit spending|cut spending|overspend|overspending|tipid|how to budget|how to save)\b/.test(
      lower
    )
  ) {
    const tip = SPENDING_TIPS[Math.floor(Date.now() / 60_000) % SPENDING_TIPS.length];
    return {
      kind: 'reply',
      intent: 'help',
      mood: 'idle',
      text: `Here's a quick tip: ${tip}`,
    };
  }

  return null;
}

export const MUNI_FRIENDLY_FALLBACK =
  "Hmm, I didn't quite catch that! Here are a few things you can ask me:\n" +
  '• "Spent 150 on coffee" or "Earned 5000 salary"\n' +
  '• "My balance" or "Can I afford 500?"\n' +
  '• "Tasks due today" or "Today\'s medicine"\n' +
  '• "Spending tips" or "help"';
