
export type TaskStatus = 'pending' | 'completed';

export type Task = {
  id: string;
  title: string;
  status: TaskStatus;
  createdAt: number;
  completedAt: number | null;
};

export type TaskFilter = 'all' | TaskStatus;

export function createTask(id: string, title: string): Task {
  const cleanTitle = title.trim();

  if (!cleanTitle || cleanTitle.length > 200) {
    throw new Error('Task title must contain 1–200 characters.');
  }

  return {
    id,
    title: cleanTitle,
    status: 'pending',
    createdAt: Date.now(),
    completedAt: null,
  };
}

export function toggleTask(task: Task): Task {
  const completed = task.status === 'pending';

  return {
    ...task,
    status: completed ? 'completed' : 'pending',
    completedAt: completed ? Date.now() : null,
  };
}
