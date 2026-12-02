import { Pressable, Text, View } from 'react-native';

import { AppIcon } from './AppIcon';
import { usePreferences } from '../context/PreferencesContext';
import {
  formatDueBadge,
  isTaskOverdue,
  type TaskSummary,
} from '../logic/tasks/taskLogic';
import { getTasksStyles } from '../styles/tasks.styles';

export type TaskItemProps = {
  task: TaskSummary;
  onOpen: (id: string) => void;
  onToggle: (task: TaskSummary) => void;
  onDelete?: (task: TaskSummary) => void;
};

export function TaskItem({ task, onOpen, onToggle }: TaskItemProps) {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getTasksStyles(palette, isDark, preferences.largeText);

  const completed = task.status === 'done';
  const dueBadge = formatDueBadge(task.dueAt);
  const overdue = isTaskOverdue(task.status, task.dueAt);

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => onToggle(task)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: completed }}
        accessibilityLabel={
          completed ? `Reopen ${task.title}` : `Complete ${task.title}`
        }
        style={styles.checkboxButton}
      >
        <View style={[styles.checkbox, completed && styles.checkboxDone]}>
          {completed ? (
            <AppIcon
              name="check"
              color={palette.success}
              size={14}
              strokeWidth={2.5}
            />
          ) : null}
        </View>
      </Pressable>

      <Pressable
        onPress={() => onOpen(task.id)}
        accessibilityRole="button"
        accessibilityLabel={`Edit task ${task.title}`}
        style={({ pressed }) => [
          styles.cardMainArea,
          pressed && styles.cardPressed,
        ]}
      >
        <Text style={styles.cardTitle} numberOfLines={2}>
          {task.title}
        </Text>

        <View style={styles.metaRow}>
          {completed ? (
            <Text style={styles.doneMetaText}>Marked done</Text>
          ) : dueBadge ? (
            <Text style={[styles.metaText, overdue && styles.overdueText]}>
              {overdue ? `Overdue · ${dueBadge}` : `Due ${dueBadge}`}
            </Text>
          ) : null}

          {!completed && task.checklistTotal > 0 ? (
            <Text style={styles.metaText}>
              {task.checklistDone}/{task.checklistTotal} steps
            </Text>
          ) : null}
        </View>
      </Pressable>
    </View>
  );
}
