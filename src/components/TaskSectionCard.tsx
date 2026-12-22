import { Pressable, Text, View } from 'react-native';

import type { TaskSummary } from '../logic/tasks/taskLogic';
import type { getTasksStyles } from '../styles/tasks.styles';
import { AppIcon } from './AppIcon';
import { TaskItem } from './TaskItem';

type TasksStyles = ReturnType<typeof getTasksStyles>;

export type TasksHeroProps = {
  activeCount: number;
  donePct: number;
  todoCount: number;
  inProgressCount: number;
  doneCount: number;
  styles: TasksStyles;
  primaryTextColor: string;
  onCreateTask: () => void;
};

export function TasksHero({
  activeCount,
  donePct,
  todoCount,
  inProgressCount,
  doneCount,
  styles,
  primaryTextColor,
  onCreateTask,
}: TasksHeroProps) {
  const stats = [
    { label: 'To Do', value: todoCount },
    { label: 'In Progress', value: inProgressCount },
    { label: 'Done', value: doneCount },
  ];

  return (
    <View style={styles.heroCard}>
      <View style={styles.headerRow}>
        <View style={styles.headerTextGroup}>
          <Text accessibilityRole="header" style={styles.headerTitle}>
            My Tasks
          </Text>
          <Text style={styles.headerSubtitle}>
            {activeCount} open {activeCount === 1 ? 'task' : 'tasks'} ·{' '}
            {donePct}% done
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Create new task"
          onPress={onCreateTask}
          style={({ pressed }) => [
            styles.addIconButton,
            pressed && styles.newTaskButtonPressed,
          ]}
        >
          <AppIcon name="plus" color={primaryTextColor} size={20} />
        </Pressable>
      </View>

      <View style={styles.heroStatsStrip}>
        {stats.map((stat, idx) => (
          <View
            key={stat.label}
            style={[
              styles.heroStatCell,
              idx > 0 && styles.heroStatCellBorder,
            ]}
          >
            <Text style={styles.heroStatValue}>{stat.value}</Text>
            <Text style={styles.heroStatLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.heroProgressTrack}>
        <View style={[styles.heroProgressFill, { width: `${donePct}%` }]} />
      </View>
    </View>
  );
}

export type TaskSectionCardProps = {
  title: string;
  dotStyle: object;
  items: TaskSummary[];
  expanded: boolean;
  onToggleExpand: () => void;
  onQuickAdd: () => void;
  onEdit: (task: TaskSummary) => void;
  onToggleTask: (task: TaskSummary) => void;
  styles: TasksStyles;
  mutedColor: string;
};

export function TaskSectionCard({
  title,
  dotStyle,
  items,
  expanded,
  onToggleExpand,
  onQuickAdd,
  onEdit,
  onToggleTask,
  styles,
  mutedColor,
}: TaskSectionCardProps) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeaderRow}>
        <Pressable
          accessibilityRole="button"
          onPress={onToggleExpand}
          style={styles.sectionHeaderLeft}
        >
          <View style={dotStyle} />
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            {title}
          </Text>
          <Text style={styles.sectionCount}>{items.length}</Text>
          <AppIcon
            name={expanded ? 'chevron-down' : 'chevron-right'}
            color={mutedColor}
            size={15}
          />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Add task to ${title}`}
          hitSlop={6}
          onPress={onQuickAdd}
          style={({ pressed }) => [
            styles.sectionAddBtn,
            pressed && styles.newTaskButtonPressed,
          ]}
        >
          <AppIcon name="plus" color={mutedColor} size={17} />
        </Pressable>
      </View>

      {expanded ? (
        items.length === 0 ? (
          <Text style={styles.sectionEmptyText}>No tasks yet.</Text>
        ) : (
          items.map((item) => (
            <TaskItem
              key={item.id}
              task={item}
              onEdit={onEdit}
              onToggle={onToggleTask}
            />
          ))
        )
      ) : null}
    </View>
  );
}
