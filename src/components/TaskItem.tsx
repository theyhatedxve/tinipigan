import { Pressable, Text, View } from 'react-native';
import {
  formatDueBadge,
  isTaskOverdue,
  type TaskSummary,
} from '../logic/tasks/taskLogic';
import { tasksStyles as styles } from '../styles/tasks.styles';

export type TaskItemProps = {
  task: TaskSummary;
  onOpen: (id: string) => void;
  onToggle: (task: TaskSummary) => void;
  onDelete: (task: TaskSummary) => void;
};

export function TaskItem({ task, onOpen, onToggle, onDelete }: TaskItemProps) {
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
        <View style={[styles.checkbox, completed && styles.checked]}>
          {completed ? <Text style={styles.checkmark}>✓</Text> : null}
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
        <Text
          style={[styles.cardTitle, completed && styles.completedTitle]}
          numberOfLines={2}
        >
          {task.title}
        </Text>

        <View style={styles.metaRow}>
          {task.status === 'in_progress' ? (
            <View style={styles.statusBadge}>
              <Text style={styles.statusBadgeText}>In Progress</Text>
            </View>
          ) : null}

          {dueBadge ? (
            <Text style={[styles.metaText, overdue && styles.overdueText]}>
              {overdue ? `Overdue · ${dueBadge}` : `Due ${dueBadge}`}
            </Text>
          ) : null}

          {task.checklistTotal > 0 ? (
            <Text style={styles.metaText}>
              {task.checklistDone}/{task.checklistTotal} steps
            </Text>
          ) : null}
        </View>
      </Pressable>

      <Pressable
        onPress={() => onDelete(task)}
        accessibilityRole="button"
        accessibilityLabel={`Delete ${task.title}`}
        style={styles.deleteButton}
      >
        <Text style={styles.deleteText}>✕</Text>
      </Pressable>
    </View>
  );
}
