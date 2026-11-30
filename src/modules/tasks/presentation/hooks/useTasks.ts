import { useMemo, useRef, useState } from 'react';

import { systemClock, type Clock } from '../../../../core/clock/clock';
import {
  createTask,
  MAX_TASK_TITLE_LENGTH,
  toggleTask,
  type Task,
  type TaskFilter,
} from '../../domain/entities/task';

export function useTasks(clock: Clock = systemClock) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<TaskFilter>('all');
  const nextId = useRef(0);

  const addTask = (title: string): boolean => {
    const cleanTitle = title.trim();

    if (!cleanTitle || cleanTitle.length > MAX_TASK_TITLE_LENGTH) {
      return false;
    }

    const now = clock.now();
    const id = `${now}-${++nextId.current}`;
    const task = createTask(id, cleanTitle, now);

    setTasks((current) => [task, ...current]);
    return true;
  };

  const changeTaskStatus = (id: string) => {
    const now = clock.now();
    setTasks((current) =>
      current.map((task) => (task.id === id ? toggleTask(task, now) : task))
    );
  };

  const deleteTask = (id: string) => {
    setTasks((current) => current.filter((task) => task.id !== id));
  };

  const filteredTasks = useMemo(() => {
    if (filter === 'all') return tasks;
    return tasks.filter((task) => task.status === filter);
  }, [tasks, filter]);

  const completedCount = tasks.filter(
    (task) => task.status === 'completed'
  ).length;

  return {
    tasks: filteredTasks,
    filter,
    setFilter,
    addTask,
    changeTaskStatus,
    deleteTask,
    totalCount: tasks.length,
    completedCount,
    pendingCount: tasks.length - completedCount,
  };
}
