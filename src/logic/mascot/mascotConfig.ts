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
  name: 'Muni',
  statusLabel: 'Offline',
  headline: 'How can I help today?',
  greeting: 'Ask about your money, pending tasks, or today’s medicine schedule.',
  inputPlaceholder: 'Ask or tell me what to log…',
} as const;

export type MascotQuickAction = {
  id: string;
  label: string;
  hint: string;
  icon: 'budget' | 'trending-down' | 'clock' | 'medicine';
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
    id: 'medicine',
    label: 'Today’s medicine',
    hint: 'See scheduled doses',
    icon: 'medicine',
    mode: 'send',
    prompt: "Today's medicine",
  },
];

export const MASCOT_SECONDARY_ACTIONS: readonly MascotQuickAction[] = [
  {
    id: 'tasks-today',
    label: 'Tasks due today',
    hint: 'See your pending tasks due today',
    icon: 'clock',
    mode: 'send',
    prompt: 'Tasks due today',
  },
];

export const MASCOT_HELP_TEXT =
  'Finance\n' +
  '• "GCash balance" / "Magkano pa sa Groceries?"\n' +
  '• "How much did I spend on Food this month?"\n' +
  '• "Goal progress for Emergency Fund"\n' +
  '• "Can I afford 500?" / "Spent 150 on coffee"\n\n' +
  'Tasks\n' +
  '• "Pending tasks" / "Tasks due today"\n' +
  '• "Add task: Pay bills tomorrow 9am"\n\n' +
  'Medicine\n' +
  '• "Today’s medicine" / "Next dose"';
