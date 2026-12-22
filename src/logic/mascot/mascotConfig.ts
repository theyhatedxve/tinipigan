// Central config for the Tinipigan mascot.
// Swap the name, greeting, or avatar component here once final artwork is ready.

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
