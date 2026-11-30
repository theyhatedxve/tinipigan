import { Alert, Pressable, Text, View } from 'react-native';

import { taskItemStyles as styles } from '../../design/task-item.styles';
import type { Task } from '../../domain/entities/task';

export type TaskItemProps = {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
};

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
  const completed = task.status === 'completed';

  const confirmDelete = () => {
    Alert.alert('Delete task?', `Delete "${task.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => onDelete(task.id),
      },
    ]);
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
