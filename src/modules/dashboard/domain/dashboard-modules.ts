export type DashboardModule = {
  readonly icon: string;
  readonly title: string;
  readonly description: string;
};

export const dashboardModules: readonly DashboardModule[] = [
  {
    icon: '✓',
    title: 'Tasks',
    description: 'Things to do',
  },
  {
    icon: '✎',
    title: 'Notes',
    description: 'Your thoughts',
  },
  {
    icon: '▦',
    title: 'Calendar',
    description: 'Your schedule',
  },
  {
    icon: '▤',
    title: 'Folders',
    description: 'Organized files',
  },
  {
    icon: '₱',
    title: 'Budget',
    description: 'Manage money',
  },
  {
    icon: '+',
    title: 'Medicine',
    description: 'Health reminders',
  },
  {
    icon: '◆',
    title: 'Vault',
    description: 'Private records',
  },
];
