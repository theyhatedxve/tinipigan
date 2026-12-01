import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';

import {
  confirmTaskDelete,
  type TaskFilter,
  type TaskSummary,
} from './taskLogic';
import {
  listTasks,
  softDeleteTask,
  toggleTaskCompletion,
} from './taskRepository';

export function useTasks() {
  const isFocused = useIsFocused();
  const [tasks, setTasks] = useState<TaskSummary[]>([]);
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function refreshTasks() {
    const result = await listTasks();
    if (!result.ok) {
      setErrorMessage(result.error);
      setIsLoading(false);
      return;
    }

    setErrorMessage(null);
    setTasks(result.data);
    setIsLoading(false);
  }

  useEffect(() => {
    if (!isFocused) return;

    let isMounted = true;

    async function load() {
      const result = await listTasks();
      if (!isMounted) return;

      if (!result.ok) {
        setErrorMessage(result.error);
      } else {
        setErrorMessage(null);
        setTasks(result.data);
      }
      setIsLoading(false);
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [isFocused]);

  function openNewTask() {
    router.push('/tasks/new');
  }

  function openTask(taskId: string) {
    router.push(`/tasks/${taskId}`);
  }

  async function handleToggleTask(task: TaskSummary) {
    const result = await toggleTaskCompletion(task);
    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }
    await refreshTasks();
  }

  function handleRequestDelete(task: TaskSummary) {
    confirmTaskDelete(task.title, async () => {
      const result = await softDeleteTask(task.id);
      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }
      await refreshTasks();
    });
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') return task.status !== 'done';
    if (filter === 'in_progress') return task.status === 'in_progress';
    if (filter === 'done') return task.status === 'done';
    return true;
  });

  const doneCount = tasks.filter((task) => task.status === 'done').length;
  const activeCount = tasks.length - doneCount;

  return {
    tasks: filteredTasks,
    filter,
    setFilter,
    isLoading,
    errorMessage,
    activeCount,
    doneCount,
    openNewTask,
    openTask,
    handleToggleTask,
    handleRequestDelete,
  };
}
