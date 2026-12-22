// Central config for the Tinipigan mascot.
// Swap the name, greeting, or artwork mapping here whenever needed.

import type { ImageSourcePropType } from 'react-native';

import type { MascotMood } from './mascotTypes';

export const MASCOT_IMAGES = {
  peekRight: require('../../../assets/Mascot/Tinipigan-peek-right.png') as ImageSourcePropType,
  welcome: require('../../../assets/Mascot/welcome.png') as ImageSourcePropType,
  celebrate: require('../../../assets/Mascot/celebrate.png') as ImageSourcePropType,
  planning: require('../../../assets/Mascot/planning.png') as ImageSourcePropType,
  rest: require('../../../assets/Mascot/rest.png') as ImageSourcePropType,
  savings: require('../../../assets/Mascot/savings.png') as ImageSourcePropType,
  search: require('../../../assets/Mascot/search.png') as ImageSourcePropType,
} as const;

export function getMascotImageForMood(mood: MascotMood): ImageSourcePropType {
  switch (mood) {
    case 'happy':
      return MASCOT_IMAGES.celebrate;
    case 'thinking':
      return MASCOT_IMAGES.search;
    case 'warning':
      return MASCOT_IMAGES.planning;
    case 'idle':
    default:
      return MASCOT_IMAGES.welcome;
  }
}

export const MASCOT_CONFIG = {
  name: 'Tinipigan',
  statusLabel: 'Offline',
  headline: 'How can I help today?',
  greeting: 'Log spending, check affordability, set reminders, or save securely.',
  inputPlaceholder: 'Ask or tell me what to log…',
} as const;

export type MascotQuickAction = {
  id: string;
  label: string;
  hint: string;
  icon: 'budget' | 'trending-down' | 'clock' | 'notes' | 'medicine' | 'vault';
  mode: 'send' | 'prefill';
  prompt: string;
};

export const MASCOT_PRIMARY_ACTIONS: readonly MascotQuickAction[] = [
  {
    id: 'afford',
    label: 'Can I afford…',
    hint: 'Check wallet & budget',
    icon: 'budget',
    mode: 'prefill',
    prompt: 'Can I afford ',
  },
  {
    id: 'expense',
    label: 'Log expense',
    hint: 'e.g. 150 on coffee',
    icon: 'trending-down',
    mode: 'prefill',
    prompt: 'Spent ',
  },
  {
    id: 'remind',
    label: 'Remind task',
    hint: 'Set a due reminder',
    icon: 'clock',
    mode: 'prefill',
    prompt: 'Remind me to ',
  },
  {
    id: 'note',
    label: 'Quick note',
    hint: 'Jot something down',
    icon: 'notes',
    mode: 'prefill',
    prompt: 'Note: ',
  },
];

export const MASCOT_SECONDARY_ACTIONS: readonly MascotQuickAction[] = [
  {
    id: 'medicine',
    label: 'Track medicine',
    hint: 'Mark dose taken',
    icon: 'medicine',
    mode: 'send',
    prompt: 'Took my vitamin',
  },
  {
    id: 'vault',
    label: 'Add to vault',
    hint: 'Encrypted login',
    icon: 'vault',
    mode: 'prefill',
    prompt: 'Save to vault ',
  },
];

export const MASCOT_HELP_TEXT =
  'Try asking:\n' +
  '• "What\'s my balance?" / "GCash balance"\n' +
  '• "Summarize my expenses today"\n' +
  '• "How\'s my budget?" / "Can I afford 500?"\n' +
  '• "I ate fishball for 40 pesos"\n' +
  '• "Transfer 100 cash to GCash" / "Cash out 200 GCash"\n' +
  '• "My tasks" / "Remind me to pay bills 9am"\n' +
  '• "Meds today" / "Took my vitamin"\n' +
  '• "Note: Buy groceries"\n' +
  '• "Add to my vault: me@email.com pass: secret"';
