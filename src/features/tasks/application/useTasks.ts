
import { useMemo, useRef, useState } from 'react';

import {
  createTask,
  toggleTask,
  type Task,
  type TaskFilter,
} from '../domain/task';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<TaskFilter>('all');
  const nextId = useRef(0);

  const addTask = (title: string): boolean => {
    const cleanTitle = title.trim();

    if (!cleanTitle || cleanTitle.length > 200) {
      return false;
    }

    const id = `${Date.now()}-${++nextId.current}`;
    const task = createTask(id, cleanTitle);

    setTasks((current) => [task, ...current]);
    return true;
  };

  const changeTaskStatus = (id: string) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? toggleTask(task) : task
      )
    );
  };

  const deleteTask = (id: string) => {
    setTasks((current) =>
      current.filter((task) => task.id !== id)
    );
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
