// Categorized, parser-verified example queries for Muni Chat.
// Every prompt here matches a real branch in mascotParser, mascotQuestionParser,
// mascotFinanceParser, mascotTransferParser, or mascotReplies.

import type { AppIconName } from '../../components/AppIcon';

export type MuniQueryMode = 'send' | 'prefill';

export type MuniQueryExample = {
  id: string;
  prompt: string;
  description: string;
  mode: MuniQueryMode;
};

export type MuniQueryCategoryId =
  | 'finance-questions'
  | 'finance-actions'
  | 'tasks'
  | 'medicine'
  | 'tips';

export type MuniQueryCategory = {
  id: MuniQueryCategoryId;
  title: string;
  shortTitle: string;
  subtitle: string;
  icon: AppIconName;
  queries: readonly MuniQueryExample[];
};

export const MUNI_QUERY_GUIDE: readonly MuniQueryCategory[] = [
  {
    id: 'finance-questions',
    title: 'Money Questions',
    shortTitle: 'Balances',
    subtitle: 'Check wallets, budgets, spending & savings goals',
    icon: 'budget',
    queries: [
      {
        id: 'q-my-balance',
        prompt: 'My balance',
        description: 'Full breakdown across all active wallets',
        mode: 'send',
      },
      {
        id: 'q-spent-today',
        prompt: 'What did I spend today?',
        description: 'Summary of expenses logged today',
        mode: 'send',
      },
      {
        id: 'q-budget-status',
        prompt: 'Budget status',
        description: 'Overview of your current monthly budget',
        mode: 'send',
      },
      {
        id: 'q-can-afford',
        prompt: 'Can I afford 500 for shoes?',
        description: 'Check wallets, envelopes & pending bills',
        mode: 'prefill',
      },
      {
        id: 'q-wallet-balance',
        prompt: 'Balance of GCash',
        description: 'Check a specific wallet by name',
        mode: 'prefill',
      },
      {
        id: 'q-envelope-left',
        prompt: 'How much is left in Groceries envelope?',
        description: 'Check remaining funds in an envelope',
        mode: 'prefill',
      },
      {
        id: 'q-category-spending',
        prompt: 'How much did I spend on Food this month?',
        description: 'Monthly total for an expense category',
        mode: 'prefill',
      },
      {
        id: 'q-goal-progress',
        prompt: 'Goal progress for Emergency Fund',
        description: 'See how close you are to a savings goal',
        mode: 'prefill',
      },
    ],
  },
  {
    id: 'finance-actions',
    title: 'Log & Move Money',
    shortTitle: 'Log Money',
    subtitle: 'Creates a confirmation card before saving',
    icon: 'trending-down',
    queries: [
      {
        id: 'a-log-expense',
        prompt: 'Spent 150 on coffee',
        description: 'Log an expense to a wallet & category',
        mode: 'prefill',
      },
      {
        id: 'a-log-income',
        prompt: 'Earned 5000 salary',
        description: 'Log income to your wallet',
        mode: 'prefill',
      },
      {
        id: 'a-transfer-wallet',
        prompt: 'Transfer 500 from Cash to GCash',
        description: 'Move funds between two wallets',
        mode: 'prefill',
      },
      {
        id: 'a-cash-out',
        prompt: 'Cashed out 200 GCash',
        description: 'Withdraw from an e-wallet to Cash',
        mode: 'prefill',
      },
      {
        id: 'a-add-budget',
        prompt: 'Budget 3000 for Food',
        description: 'Create or allocate to a budget envelope',
        mode: 'prefill',
      },
    ],
  },
  {
    id: 'tasks',
    title: 'Tasks & Reminders',
    shortTitle: 'Tasks',
    subtitle: 'Review open tasks or schedule new reminders',
    icon: 'tasks',
    queries: [
      {
        id: 't-due-today',
        prompt: 'Tasks due today',
        description: 'List pending tasks scheduled for today',
        mode: 'send',
      },
      {
        id: 't-all-pending',
        prompt: 'Show all pending tasks',
        description: 'View every open task & overdue items',
        mode: 'send',
      },
      {
        id: 't-remind-tomorrow',
        prompt: 'Remind me to pay bills tomorrow 9am',
        description: 'Add a task with a due date & reminder',
        mode: 'prefill',
      },
      {
        id: 't-add-tonight',
        prompt: 'Add task: Buy groceries tonight',
        description: 'Schedule a task due at 8:00 PM tonight',
        mode: 'prefill',
      },
    ],
  },
  {
    id: 'medicine',
    title: 'Medicine',
    shortTitle: 'Medicine',
    subtitle: 'Check today’s scheduled doses & next timing',
    icon: 'medicine',
    queries: [
      {
        id: 'm-today',
        prompt: "Today's medicine",
        description: 'Full dose schedule & progress for today',
        mode: 'send',
      },
      {
        id: 'm-next-dose',
        prompt: 'What is my next dose?',
        description: 'See your next upcoming dose & countdown',
        mode: 'send',
      },
    ],
  },
  {
    id: 'tips',
    title: 'Tips & Help',
    shortTitle: 'Tips',
    subtitle: 'Saving ideas & Muni’s quick reference',
    icon: 'wand',
    queries: [
      {
        id: 'h-spending-tips',
        prompt: 'Spending tips',
        description: 'Get a practical tip to curb overspending',
        mode: 'send',
      },
      {
        id: 'h-help',
        prompt: 'Help',
        description: 'Show Muni’s built-in command summary',
        mode: 'send',
      },
    ],
  },
];
