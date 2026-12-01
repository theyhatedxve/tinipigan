import { useState } from 'react';
import {
  createTask,
  MAX_TASK_TITLE_LENGTH,
  toggleTask,
  type Task,
  type TaskFilter,
} from './taskLogic';

let nextTaskNumber = 0;

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<TaskFilter>('all');

  function addTask(title: string): boolean {
    const cleanTitle = title.trim();

    if (!cleanTitle || cleanTitle.length > MAX_TASK_TITLE_LENGTH) {
      return false;
    }

    const now = Date.now();
    const id = `${now}-${++nextTaskNumber}`;
    const newTask = createTask(id, cleanTitle, now);

    setTasks((currentTasks) => [newTask, ...currentTasks]);
    return true;
  }

  function changeTaskStatus(id: string) {
    const now = Date.now();
    setTasks((currentTasks) =>
      currentTasks.map((task) => (task.id === id ? toggleTask(task, now) : task))
    );
  }

  function deleteTask(id: string) {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== id));
  }

  const filteredTasks =
    filter === 'all'
      ? tasks
      : tasks.filter((task) => task.status === filter);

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
