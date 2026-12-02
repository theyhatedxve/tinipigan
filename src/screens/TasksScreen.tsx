import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { TaskItem } from '../components/TaskItem';
import { usePreferences } from '../context/PreferencesContext';
import type { TaskFilter, TaskSummary } from '../logic/tasks/taskLogic';
import { useTasks } from '../logic/tasks/useTasks';
import { getTasksStyles } from '../styles/tasks.styles';

const FILTER_OPTIONS: { key: TaskFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'done', label: 'Done' },
];

function SectionBlock({
  title,
  items,
  styles,
  onOpen,
  onToggle,
}: {
  title: string;
  items: TaskSummary[];
  styles: ReturnType<typeof getTasksStyles>;
  onOpen: (id: string) => void;
  onToggle: (task: TaskSummary) => void;
}) {
  return (
    <View style={styles.sectionBlock}>
      <View style={styles.sectionHeaderRow}>
        <Text accessibilityRole="header" style={styles.sectionHeading}>
          {title}
        </Text>
        <Text style={styles.sectionCount}>{items.length}</Text>
      </View>
      {items.map((item) => (
        <TaskItem
          key={item.id}
          task={item}
          onOpen={onOpen}
          onToggle={onToggle}
        />
      ))}
    </View>
  );
}

export function TasksScreen() {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getTasksStyles(palette, isDark, preferences.largeText);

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
  } = useTasks();

  const todoTasks = tasks.filter((item) => item.status === 'open');
  const inProgressTasks = tasks.filter((item) => item.status === 'in_progress');
  const completedTasks = tasks.filter((item) => item.status === 'done');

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
              styles.newTaskButton,
              pressed && styles.newTaskButtonPressed,
            ]}
          >
            <Text style={styles.newTaskButtonLabel}>+ New task</Text>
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
            <ActivityIndicator color={palette.primary} size="large" />
          </View>
        ) : tasks.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconTile}>
              <AppIcon name="tasks" color={palette.primary} size={24} />
            </View>
            <Text style={styles.emptyTitle}>
              {filter === 'done'
                ? 'No completed tasks'
                : filter === 'all'
                  ? 'No tasks yet'
                  : 'No tasks in this view'}
            </Text>
            <Text style={styles.emptyMessage}>
              {filter === 'done'
                ? 'Tasks you mark done will appear here.'
                : filter === 'all'
                  ? 'Add a task to keep track of what you need to do.'
                  : 'Switch to all tasks or add a new one.'}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={filter === 'all' ? openNewTask : () => setFilter('all')}
              style={({ pressed }) => [
                styles.emptyCtaButton,
                pressed && styles.newTaskButtonPressed,
              ]}
            >
              <Text style={styles.newTaskButtonLabel}>
                {filter === 'all' ? 'Create task' : 'Show all tasks'}
              </Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {filter === 'all' ? (
              <>
                <SectionBlock
                  title="To do"
                  items={todoTasks}
                  styles={styles}
                  onOpen={openTask}
                  onToggle={handleToggleTask}
                />
                <SectionBlock
                  title="In progress"
                  items={inProgressTasks}
                  styles={styles}
                  onOpen={openTask}
                  onToggle={handleToggleTask}
                />
                <SectionBlock
                  title="Completed"
                  items={completedTasks}
                  styles={styles}
                  onOpen={openTask}
                  onToggle={handleToggleTask}
                />
              </>
            ) : (
              tasks.map((item) => (
                <TaskItem
                  key={item.id}
                  task={item}
                  onOpen={openTask}
                  onToggle={handleToggleTask}
                />
              ))
            )}
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}
