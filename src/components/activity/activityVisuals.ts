import type { AppIconName } from '../AppIcon';
import type {
  ActivityActionKind,
  ActivityCategory,
} from '../../logic/activity/activityLogRepository';

export type ActivityFilterOption = {
  id: ActivityCategory;
  label: string;
  icon: AppIconName;
};

export const ACTIVITY_FILTERS: ActivityFilterOption[] = [
  { id: 'all', label: 'All', icon: 'layout-grid' },
  { id: 'security', label: 'Security', icon: 'shield-check' },
  { id: 'vault', label: 'Vault', icon: 'key-round' },
  { id: 'folders', label: 'Folders', icon: 'folders' },
  { id: 'notes', label: 'Notes', icon: 'notes' },
  { id: 'tasks', label: 'Tasks', icon: 'tasks' },
  { id: 'finance', label: 'Finance', icon: 'budget' },
  { id: 'backup', label: 'Backup', icon: 'download' },
];

export const CATEGORY_LABELS: Record<Exclude<ActivityCategory, 'all'>, string> = {
  security: 'Security',
  vault: 'Vault',
  folders: 'Folders',
  notes: 'Notes',
  tasks: 'Tasks',
  finance: 'Finance',
  backup: 'Backup',
};

export const ACTION_LABELS: Record<ActivityActionKind, string> = {
  created: 'Created',
  updated: 'Updated',
  deleted: 'Deleted',
  imported: 'Imported',
  backup: 'Backup',
  reset: 'Reset',
  security: 'Security',
};

export type ActivityTint = {
  bg: string;
  color: string;
  border: string;
};

export function getActionTint(
  action: ActivityActionKind,
  isDark: boolean
): ActivityTint {
  switch (action) {
    case 'deleted':
    case 'reset':
      return {
        bg: isDark ? '#3A1522' : '#FFF1F2',
        color: isDark ? '#FB7185' : '#BE123C',
        border: isDark ? '#5C2236' : '#FECDD3',
      };
    case 'created':
      return {
        bg: isDark ? '#112E20' : '#ECFDF3',
        color: isDark ? '#4ADE80' : '#15803D',
        border: isDark ? '#1D4D35' : '#BBF7D0',
      };
    case 'backup':
    case 'imported':
      return {
        bg: isDark ? '#142647' : '#EFF6FF',
        color: isDark ? '#60A5FA' : '#1D4ED8',
        border: isDark ? '#213E73' : '#BFDBFE',
      };
    case 'security':
      return {
        bg: isDark ? '#2C1B47' : '#F5EEFF',
        color: isDark ? '#C084FC' : '#7525D8',
        border: isDark ? '#462B70' : '#E2D0FC',
      };
    case 'updated':
    default:
      return {
        bg: isDark ? '#332414' : '#FFFBEB',
        color: isDark ? '#FBBF24' : '#B45309',
        border: isDark ? '#543B1F' : '#FDE68A',
      };
  }
}

export function getCategoryAccent(
  category: Exclude<ActivityCategory, 'all'>,
  isDark: boolean
): { bg: string; color: string } {
  switch (category) {
    case 'security':
      return {
        bg: isDark ? '#2C1B47' : '#F5EEFF',
        color: isDark ? '#C084FC' : '#7525D8',
      };
    case 'vault':
      return {
        bg: isDark ? '#1D2448' : '#EEF2FF',
        color: isDark ? '#818CF8' : '#4338CA',
      };
    case 'folders':
      return {
        bg: isDark ? '#332414' : '#FEF3C7',
        color: isDark ? '#FBBF24' : '#B45309',
      };
    case 'notes':
      return {
        bg: isDark ? '#132C36' : '#ECFEFF',
        color: isDark ? '#38BDF8' : '#0369A1',
      };
    case 'tasks':
      return {
        bg: isDark ? '#112E20' : '#ECFDF3',
        color: isDark ? '#4ADE80' : '#15803D',
      };
    case 'finance':
      return {
        bg: isDark ? '#122E2B' : '#F0FDFA',
        color: isDark ? '#2DD4BF' : '#0F766E',
      };
    case 'backup':
      return {
        bg: isDark ? '#142647' : '#EFF6FF',
        color: isDark ? '#60A5FA' : '#1D4ED8',
      };
  }
}
