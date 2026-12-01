import { Alert } from 'react-native';

export const MAX_TASK_TITLE_LENGTH = 200;
export const MAX_TASK_DESCRIPTION_LENGTH = 2_000;
export const MAX_CHECKLIST_LABEL_LENGTH = 200;

export type TaskStatus = 'open' | 'in_progress' | 'done';
export type TaskFilter = 'all' | 'active' | 'in_progress' | 'done';

export type TaskChecklistItem = {
  id: string;
  label: string;
  isDone: boolean;
  sortOrder: number;
};

export type TaskSummary = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  dueAt: number | null;
  dueTimezone: string | null;
  completedAt: number | null;
  checklistTotal: number;
  checklistDone: number;
  createdAt: number;
  updatedAt: number;
};

export type TaskDetail = {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  dueAt: number | null;
  dueTimezone: string | null;
  completedAt: number | null;
  checklist: TaskChecklistItem[];
  reminderEnabled: boolean;
};

export function getDeviceTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}

export function getStatusLabel(status: TaskStatus): string {
  if (status === 'in_progress') return 'In Progress';
  if (status === 'done') return 'Done';
  return 'Open';
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatDateInput(timestampMs: number): string {
  const date = new Date(timestampMs);
  const year = date.getFullYear();
  const month = padTwo(date.getMonth() + 1);
  const day = padTwo(date.getDate());
  return `${year}-${month}-${day}`;
}

export function formatTimeInput(timestampMs: number): string {
  const date = new Date(timestampMs);
  return `${padTwo(date.getHours())}:${padTwo(date.getMinutes())}`;
}

export function getPresetDateString(daysFromToday: number): string {
  const date = new Date();
  date.setHours(9, 0, 0, 0);
  date.setDate(date.getDate() + daysFromToday);
  return formatDateInput(date.getTime());
}

// Parse YYYY-MM-DD and optional HH:MM (24-hour) into an epoch timestamp.
export function parseDueDateTimeInput(
  dateText: string,
  timeText: string
): { ok: true; dueAt: number | null } | { ok: false; error: string } {
  const cleanDate = dateText.trim();
  const cleanTime = timeText.trim();

  if (!cleanDate && !cleanTime) {
    return { ok: true, dueAt: null };
  }

  if (!cleanDate && cleanTime) {
    return { ok: false, error: 'Enter a due date (YYYY-MM-DD) for the time.' };
  }

  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(cleanDate);
  if (!dateMatch) {
    return { ok: false, error: 'Use YYYY-MM-DD format for due date.' };
  }

  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const day = Number(dateMatch[3]);

  let hours = 9;
  let minutes = 0;

  if (cleanTime) {
    const timeMatch = /^(\d{2}):(\d{2})$/.exec(cleanTime);
    if (!timeMatch) {
      return { ok: false, error: 'Use HH:MM (24-hour) format for due time.' };
    }
    hours = Number(timeMatch[1]);
    minutes = Number(timeMatch[2]);

    if (hours > 23 || minutes > 59) {
      return { ok: false, error: 'Due time must be between 00:00 and 23:59.' };
    }
  }

  const built = new Date(year, month - 1, day, hours, minutes, 0, 0);
  if (
    built.getFullYear() !== year ||
    built.getMonth() !== month - 1 ||
    built.getDate() !== day
  ) {
    return { ok: false, error: 'Enter a valid calendar date.' };
  }

  return { ok: true, dueAt: built.getTime() };
}

export function formatDueBadge(dueAt: number | null): string | null {
  if (dueAt === null) return null;
  const date = new Date(dueAt);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function isTaskOverdue(
  status: TaskStatus,
  dueAt: number | null,
  now: number = Date.now()
): boolean {
  return status !== 'done' && dueAt !== null && dueAt < now;
}

export function confirmTaskDelete(taskTitle: string, onConfirm: () => void) {
  Alert.alert('Delete task?', `Move "${taskTitle}" to trash?`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onConfirm },
  ]);
}
