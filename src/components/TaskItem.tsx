import { Pressable, Text, View } from 'react-native';

import { AppIcon } from './AppIcon';
import { usePreferences } from '../context/PreferencesContext';
import {
  formatCompletedTimestamp,
  formatDueBadge,
  getPriorityLabel,
  isTaskOverdue,
  type TaskSummary,
} from '../logic/tasks/taskLogic';
import { getTasksStyles } from '../styles/tasks.styles';

export type TaskItemProps = {
  task: TaskSummary;
  onEdit: (task: TaskSummary) => void;
  onToggle: (task: TaskSummary) => void;
  onDelete?: (task: TaskSummary) => void;
};

export function TaskItem({ task, onEdit, onToggle }: TaskItemProps) {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getTasksStyles(palette, isDark, preferences.largeText);

  const completed = task.status === 'done';
  const dueBadge = formatDueBadge(task.dueAt);
  const overdue = isTaskOverdue(task.status, task.dueAt);

  const priorityPillStyle =
    task.priority === 'high'
      ? styles.priorityPillHigh
      : task.priority === 'medium'
        ? styles.priorityPillMedium
        : styles.priorityPillLow;
  const priorityTextStyle =
    task.priority === 'high'
      ? styles.priorityTextHigh
      : task.priority === 'medium'
        ? styles.priorityTextMedium
        : styles.priorityTextLow;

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
            <AppIcon name="check" color="#FFFFFF" size={14} strokeWidth={2.6} />
          ) : null}
        </View>
      </Pressable>

      <Pressable
        onPress={() => onEdit(task)}
        accessibilityRole="button"
        accessibilityLabel={`Edit task ${task.title}`}
        style={({ pressed }) => [
          styles.cardMainArea,
          pressed && styles.cardPressed,
        ]}
      >
        <Text
          style={[styles.cardTitle, completed && styles.cardTitleDone]}
          numberOfLines={2}
        >
          {task.title}
        </Text>

        {completed ? (
          <Text style={styles.completedTimeText}>
            {formatCompletedTimestamp(task.completedAt)}
          </Text>
        ) : task.description ? (
          <Text style={styles.cardDesc} numberOfLines={1}>
            {task.description}
          </Text>
        ) : null}

        <View style={styles.metaRow}>
          {dueBadge ? (
            <View style={[styles.duePill, overdue && styles.duePillOverdue]}>
              <AppIcon
                name="calendar"
                color={overdue ? palette.danger : palette.muted}
                size={11}
              />
              <Text
                style={[
                  styles.duePillText,
                  overdue && styles.duePillTextOverdue,
                ]}
              >
                {dueBadge}
              </Text>
            </View>
          ) : null}

          <View style={priorityPillStyle}>
            <Text style={priorityTextStyle}>
              {getPriorityLabel(task.priority)}
            </Text>
          </View>

          {task.tags.slice(0, 2).map((tag) => (
            <Text key={tag} style={styles.tagInlineText}>
              #{tag}
            </Text>
          ))}
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Edit ${task.title}`}
        onPress={() => onEdit(task)}
        style={styles.rowActionBtn}
      >
        <AppIcon name="pencil" color={palette.muted} size={15} />
      </Pressable>
    </View>
  );
}
