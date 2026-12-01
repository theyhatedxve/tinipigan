import { Pressable, Text, View } from 'react-native';
import { confirmTaskDelete, type Task } from '../logic/tasks/taskLogic';
import { taskItemStyles as styles } from '../styles/tasks.styles';

export type TaskItemProps = {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
};

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
  const completed = task.status === 'completed';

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
          {completed ? <Text style={styles.checkmark}>✓</Text> : null}
        </View>

        <Text
          style={[styles.title, completed && styles.completedTitle]}
          numberOfLines={3}
        >
          {task.title}
        </Text>
      </Pressable>

      <Pressable
        onPress={() => confirmTaskDelete(task.title, () => onDelete(task.id))}
        accessibilityRole="button"
        accessibilityLabel={`Delete ${task.title}`}
        style={styles.deleteButton}
      >
        <Text style={styles.deleteText}>✕</Text>
      </Pressable>
    </View>
  );
}
