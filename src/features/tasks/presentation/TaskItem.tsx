
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '../../../design/tokens/theme';
import type { Task } from '../domain/task';

type TaskItemProps = {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
};

export function TaskItem({
  task,
  onToggle,
  onDelete,
}: TaskItemProps) {
  const completed = task.status === 'completed';

  const confirmDelete = () => {
    Alert.alert(
      'Delete task?',
      `Delete "${task.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete(task.id),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => onToggle(task.id)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: completed }}
        accessibilityLabel={task.title}
        style={styles.taskArea}
      >
        <View style={[styles.checkbox, completed && styles.checked]}>
          {completed && <Text style={styles.checkmark}>✓</Text>}
        </View>

        <Text
          style={[styles.title, completed && styles.completedTitle]}
          numberOfLines={3}
        >
          {task.title}
        </Text>
      </Pressable>

      <Pressable
        onPress={confirmDelete}
        accessibilityRole="button"
        accessibilityLabel={`Delete ${task.title}`}
        style={styles.deleteButton}
      >
        <Text style={styles.deleteText}>✕</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
  },
  taskArea: {
    flex: 1,
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  checked: {
    backgroundColor: colors.primary,
  },
  checkmark: {
    color: colors.primaryText,
    fontWeight: '800',
  },
  title: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    color: colors.muted,
  },
  deleteButton: {
    width: 48,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteText: {
    fontSize: 18,
    color: colors.muted,
  },
});
