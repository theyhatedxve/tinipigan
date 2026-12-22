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
  name: 'Assistant',
  subtitle: 'Local hybrid assistant · Offline only',
  greeting:
    'Ask if you can afford something, log an expense, add a note, set a task reminder, track medicine, or save a vault item.',
  inputPlaceholder: 'e.g. Spent 250 on lunch from GCash',
} as const;

export const MASCOT_QUICK_PROMPTS = [
  'Can I afford 500 for shoes?',
  'Spent 150 on coffee',
  'Remind me to pay bills tomorrow 9am',
  'Note: Buy groceries',
  'Took my vitamin',
] as const;

export const MASCOT_HELP_TEXT =
  'Try commands like:\n' +
  '• "Can I afford 500 for shoes?"\n' +
  '• "Spent 250 on lunch from GCash"\n' +
  '• "Received 5000 salary to BDO"\n' +
  '• "Transfer 500 from GCash to Cash"\n' +
  '• "Budget 3000 for Food"\n' +
  '• "Note: Dentist appointment Friday"\n' +
  '• "Remind me to pay bills tomorrow 9am"\n' +
  '• "Took my vitamin" or "Add medicine Vitamin C 8am"\n' +
  '• "Save to vault GitHub user: me pass: secret"';
