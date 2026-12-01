import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TaskItem } from '../components/TaskItem';
import type { TaskFilter } from '../logic/tasks/taskLogic';
import { useTasks } from '../logic/tasks/useTasks';
import { tasksStyles as styles } from '../styles/tasks.styles';
import { colors } from '../styles/theme';

const FILTER_OPTIONS: { key: TaskFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'done', label: 'Done' },
];

export function TasksScreen() {
  const {
    tasks,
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
  } = useTasks();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screenContainer}>
        <View style={styles.headerRow}>
          <View style={styles.headerTextGroup}>
            <Text accessibilityRole="header" style={styles.headerTitle}>
              Tasks
            </Text>
            <Text style={styles.headerSubtitle}>
              {activeCount} active · {doneCount} done
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create new task"
            onPress={openNewTask}
            style={({ pressed }) => [
              styles.primaryAction,
              pressed && styles.primaryActionPressed,
            ]}
          >
            <Text style={styles.primaryActionLabel}>+ New</Text>
          </Pressable>
        </View>

        <View style={styles.filterRow}>
          {FILTER_OPTIONS.map((option) => {
            const active = filter === option.key;
            return (
              <Pressable
                key={option.key}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setFilter(option.key)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text
                  style={[
                    styles.filterChipLabel,
                    active && styles.filterChipLabelActive,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {errorMessage ? (
          <View style={styles.errorBanner} accessibilityRole="alert">
            <Text style={styles.errorBannerText}>{errorMessage}</Text>
          </View>
        ) : null}

        {isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator color={colors.primary} size="large" />
          </View>
        ) : tasks.length === 0 ? (
          <View style={styles.centerState}>
            <Text style={styles.emptyEmoji}>✓</Text>
            <Text style={styles.emptyTitle}>No tasks in this view</Text>
            <Text style={styles.emptyMessage}>
              Tap "+ New" to add a task, due date, or checklist.
            </Text>
          </View>
        ) : (
          <FlatList
            data={tasks}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <TaskItem
                task={item}
                onOpen={openTask}
                onToggle={handleToggleTask}
                onDelete={handleRequestDelete}
              />
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
