export type TabScreenItem = {
  name: string;
  title: string;
  icon: string;
};

export const TAB_SCREENS: TabScreenItem[] = [
  { name: 'index', title: 'Home', icon: '⌂' },
  { name: 'tasks', title: 'Tasks', icon: '✓' },
  { name: 'notes', title: 'Notes', icon: '✎' },
  { name: 'calendar', title: 'Calendar', icon: '▦' },
  { name: 'folders', title: 'Folders', icon: '▤' },
];

export function getTabIcon(routeName: string): string {
  const match = TAB_SCREENS.find((tab) => tab.name === routeName);
  return match ? match.icon : '•';
}
