import { Alert } from 'react-native';

export const MAX_TASK_TITLE_LENGTH = 200;

export type TaskStatus = 'pending' | 'completed';
export type TaskFilter = 'all' | TaskStatus;

export type Task = {
  id: string;
  title: string;
  status: TaskStatus;
  createdAt: number;
  completedAt: number | null;
};

export function createTask(
  id: string,
  title: string,
  now: number = Date.now()
): Task {
  const cleanTitle = title.trim();

  if (!cleanTitle || cleanTitle.length > MAX_TASK_TITLE_LENGTH) {
    throw new Error('Task title must contain 1–200 characters.');
  }

  return {
    id,
    title: cleanTitle,
    status: 'pending',
    createdAt: now,
    completedAt: null,
  };
}

export function toggleTask(task: Task, now: number = Date.now()): Task {
  const completed = task.status === 'pending';

  return {
    ...task,
    status: completed ? 'completed' : 'pending',
    completedAt: completed ? now : null,
  };
}

export function confirmTaskDelete(taskTitle: string, onConfirm: () => void) {
  Alert.alert('Delete task?', `Delete "${taskTitle}"?`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onConfirm },
  ]);
}
