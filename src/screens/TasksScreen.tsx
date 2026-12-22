import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { TaskItem } from '../components/TaskItem';
import { usePreferences } from '../context/PreferencesContext';
import type {
  TaskPriority,
  TaskStatus,
  TaskSummary,
} from '../logic/tasks/taskLogic';
import { useTasks } from '../logic/tasks/useTasks';
import { getTasksStyles } from '../styles/tasks.styles';

const PRIORITY_OPTIONS: { id: TaskPriority; label: string }[] = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
];

const STATUS_OPTIONS: { id: TaskStatus; label: string }[] = [
  { id: 'open', label: 'To Do' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'done', label: 'Completed' },
];

function StatusSectionCard({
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
}: {
  title: string;
  dotStyle: object;
  items: TaskSummary[];
  expanded: boolean;
  onToggleExpand: () => void;
  onQuickAdd: () => void;
  onEdit: (task: TaskSummary) => void;
  onToggleTask: (task: TaskSummary) => void;
  styles: ReturnType<typeof getTasksStyles>;
  mutedColor: string;
}) {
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
          <View style={styles.sectionCountBadge}>
            <Text style={styles.sectionCount}>{items.length}</Text>
          </View>
          <AppIcon
            name={expanded ? 'chevron-down' : 'chevron-right'}
            color={mutedColor}
            size={15}
          />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Add task to ${title}`}
          onPress={onQuickAdd}
          style={styles.sectionAddBtn}
        >
          <AppIcon name="plus" color={mutedColor} size={17} />
        </Pressable>
      </View>

      {expanded ? (
        items.length === 0 ? (
          <Text style={styles.sectionEmptyText}>No tasks.</Text>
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

export function TasksScreen() {
  const { palette, isDark, preferences } = usePreferences();
  const styles = useMemo(
    () => getTasksStyles(palette, isDark, preferences.largeText),
    [palette, isDark, preferences.largeText]
  );

  const {
    tasks,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    selectedTag,
    setSelectedTag,
    allTags,
    isLoading,
    isSaving,
    errorMessage,
    activeCount,
    modalOpen,
    editingTaskId,
    formTitle,
    setFormTitle,
    formDescription,
    setFormDescription,
    formDueDate,
    setFormDueDate,
    formPriority,
    setFormPriority,
    formStatus,
    setFormStatus,
    formTagsText,
    setFormTagsText,
    formError,
    openNewTaskModal,
    openEditTaskModal,
    closeTaskModal,
    applyFormDatePreset,
    saveTaskModal,
    handleToggleTask,
    handleRequestDelete,
  } = useTasks();

  const [expandTodo, setExpandTodo] = useState(true);
  const [expandProgress, setExpandProgress] = useState(true);
  const [expandDone, setExpandDone] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<
    'status' | 'priority' | null
  >(null);

  const todoTasks = tasks.filter((item) => item.status === 'open');
  const inProgressTasks = tasks.filter((item) => item.status === 'in_progress');
  const completedTasks = tasks.filter((item) => item.status === 'done');
  const donePct =
    tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  const editingTaskObj = editingTaskId
    ? tasks.find((t) => t.id === editingTaskId) ?? null
    : null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screenContainer}>
        {/* Deep Purple Task Hero */}
        <View style={styles.heroCard}>
          <View style={styles.heroWaveOuter} />

          <View style={styles.headerRow}>
            <View style={styles.headerTextGroup}>
              <Text accessibilityRole="header" style={styles.headerTitle}>
                My Tasks
              </Text>
              <Text style={styles.headerSubtitle}>
                {activeCount} open {activeCount === 1 ? 'task' : 'tasks'} ·{' '}
                {donePct}% completed
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Create new task"
              onPress={() => openNewTaskModal('open')}
              style={({ pressed }) => [
                styles.addIconButton,
                pressed && styles.newTaskButtonPressed,
              ]}
            >
              <AppIcon name="plus" color="#FFFFFF" size={20} />
            </Pressable>
          </View>

          <View style={styles.heroStatsRow}>
            <View style={styles.heroStatTile}>
              <Text style={styles.heroStatLabel}>To Do</Text>
              <Text style={styles.heroStatValue}>{todoTasks.length}</Text>
            </View>
            <View style={styles.heroStatTile}>
              <Text style={styles.heroStatLabel}>In Progress</Text>
              <Text style={styles.heroStatValue}>{inProgressTasks.length}</Text>
            </View>
            <View style={styles.heroStatTile}>
              <Text style={styles.heroStatLabel}>Done</Text>
              <Text style={styles.heroStatValue}>{completedTasks.length}</Text>
            </View>
          </View>

          <View style={styles.heroProgressTrack}>
            <View
              style={[styles.heroProgressFill, { width: `${donePct}%` }]}
            />
          </View>
        </View>

        {/* Search + Sort Toggle */}
        <View style={styles.toolbarRow}>
          <View style={styles.searchBox}>
            <AppIcon name="search" color={palette.muted} size={16} />
            <TextInput
              accessibilityLabel="Search tasks"
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search tasks"
              placeholderTextColor={palette.muted}
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.searchInput}
            />
            {searchQuery ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                hitSlop={10}
                onPress={() => setSearchQuery('')}
              >
                <AppIcon name="x" color={palette.muted} size={16} />
              </Pressable>
            ) : null}
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() =>
              setSortBy((prev) =>
                prev === 'due_date' ? 'priority' : 'due_date'
              )
            }
            style={styles.sortChip}
          >
            <Text style={styles.sortChipText}>
              {sortBy === 'due_date' ? 'Due date' : 'Priority'}
            </Text>
            <AppIcon name="chevron-down" color={palette.primary} size={14} />
          </Pressable>
        </View>

        {/* Tag Filter Chips */}
        {allTags.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tagsScroll}
            style={{ flexGrow: 0 }}
          >
            <Pressable
              accessibilityRole="button"
              onPress={() => setSelectedTag(null)}
              style={[
                styles.filterChip,
                selectedTag === null && styles.filterChipActive,
              ]}
            >
              <Text
                style={[
                  styles.filterChipLabel,
                  selectedTag === null && styles.filterChipLabelActive,
                ]}
              >
                All tags
              </Text>
            </Pressable>
            {allTags.map((tag) => {
              const active = selectedTag === tag;
              return (
                <Pressable
                  key={tag}
                  accessibilityRole="button"
                  onPress={() => setSelectedTag(active ? null : tag)}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                >
                  <Text
                    style={[
                      styles.filterChipLabel,
                      active && styles.filterChipLabelActive,
                    ]}
                  >
                    #{tag}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}

        {errorMessage ? (
          <View style={styles.errorBanner} accessibilityRole="alert">
            <Text style={styles.errorBannerText}>{errorMessage}</Text>
          </View>
        ) : null}

        {isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator color={palette.primary} size="large" />
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <StatusSectionCard
              title="To Do"
              dotStyle={styles.statusDotTodo}
              items={todoTasks}
              expanded={expandTodo}
              onToggleExpand={() => setExpandTodo((v) => !v)}
              onQuickAdd={() => openNewTaskModal('open')}
              onEdit={openEditTaskModal}
              onToggleTask={handleToggleTask}
              styles={styles}
              mutedColor={palette.muted}
            />

            <StatusSectionCard
              title="In Progress"
              dotStyle={styles.statusDotProgress}
              items={inProgressTasks}
              expanded={expandProgress}
              onToggleExpand={() => setExpandProgress((v) => !v)}
              onQuickAdd={() => openNewTaskModal('in_progress')}
              onEdit={openEditTaskModal}
              onToggleTask={handleToggleTask}
              styles={styles}
              mutedColor={palette.muted}
            />

            <StatusSectionCard
              title="Completed"
              dotStyle={styles.statusDotDone}
              items={completedTasks}
              expanded={expandDone}
              onToggleExpand={() => setExpandDone((v) => !v)}
              onQuickAdd={() => openNewTaskModal('done')}
              onEdit={openEditTaskModal}
              onToggleTask={handleToggleTask}
              styles={styles}
              mutedColor={palette.muted}
            />
          </ScrollView>
        )}
      </View>

      {/* POP-UP MODAL: New / Edit Task (Images 3 & 4) */}
      <Modal
        visible={modalOpen}
        transparent
        animationType="slide"
        onRequestClose={closeTaskModal}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingTaskId ? 'Edit task' : 'New task'}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close"
                onPress={closeTaskModal}
                style={styles.rowActionBtn}
              >
                <AppIcon name="x" color={palette.muted} size={18} />
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={styles.modalBody}
              keyboardShouldPersistTaps="handled"
            >
              {formError ? (
                <View style={styles.errorBanner} accessibilityRole="alert">
                  <Text style={styles.errorBannerText}>{formError}</Text>
                </View>
              ) : null}

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldEyebrow}>TITLE</Text>
                <TextInput
                  accessibilityLabel="Task title"
                  value={formTitle}
                  onChangeText={setFormTitle}
                  placeholder="What needs doing?"
                  placeholderTextColor={palette.muted}
                  maxLength={200}
                  style={styles.modalInput}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldEyebrow}>DESCRIPTION</Text>
                <TextInput
                  accessibilityLabel="Task description"
                  value={formDescription}
                  onChangeText={setFormDescription}
                  placeholder="Details..."
                  placeholderTextColor={palette.muted}
                  multiline
                  maxLength={1500}
                  style={[styles.modalInput, styles.modalTextarea]}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldEyebrow}>DUE DATE (YYYY-MM-DD)</Text>
                <TextInput
                  accessibilityLabel="Due date YYYY-MM-DD"
                  value={formDueDate}
                  onChangeText={setFormDueDate}
                  placeholder="2026-12-10"
                  placeholderTextColor={palette.muted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  maxLength={10}
                  style={styles.modalInput}
                />
                <View style={styles.presetRow}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => applyFormDatePreset(0)}
                    style={styles.presetButton}
                  >
                    <Text style={styles.presetButtonLabel}>Today</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => applyFormDatePreset(1)}
                    style={styles.presetButton}
                  >
                    <Text style={styles.presetButtonLabel}>Tomorrow</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => applyFormDatePreset(7)}
                    style={styles.presetButton}
                  >
                    <Text style={styles.presetButtonLabel}>+7 Days</Text>
                  </Pressable>
                  {formDueDate ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setFormDueDate('')}
                      style={styles.presetButton}
                    >
                      <Text style={styles.presetButtonLabel}>Clear</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>

              <View style={styles.twoColRow}>
                <View style={styles.twoColItem}>
                  <Text style={styles.fieldEyebrow}>STATUS</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Select status"
                    onPress={() =>
                      setOpenDropdown((prev) =>
                        prev === 'status' ? null : 'status'
                      )
                    }
                    style={[
                      styles.dropdownTrigger,
                      openDropdown === 'status' && styles.dropdownTriggerOpen,
                    ]}
                  >
                    <Text style={styles.dropdownValueText} numberOfLines={1}>
                      {STATUS_OPTIONS.find((o) => o.id === formStatus)?.label ??
                        'To Do'}
                    </Text>
                    <AppIcon
                      name="chevron-down"
                      color={palette.muted}
                      size={16}
                    />
                  </Pressable>

                  {openDropdown === 'status' ? (
                    <View style={styles.dropdownMenu}>
                      {STATUS_OPTIONS.map((opt) => {
                        const active = formStatus === opt.id;
                        return (
                          <Pressable
                            key={opt.id}
                            accessibilityRole="radio"
                            accessibilityState={{ checked: active }}
                            onPress={() => {
                              setFormStatus(opt.id);
                              setOpenDropdown(null);
                            }}
                            style={[
                              styles.dropdownOption,
                              active && styles.dropdownOptionActive,
                            ]}
                          >
                            <Text
                              style={[
                                styles.dropdownOptionText,
                                active && styles.dropdownOptionTextActive,
                              ]}
                            >
                              {opt.label}
                            </Text>
                            {active ? (
                              <AppIcon
                                name="check"
                                color={palette.primary}
                                size={14}
                              />
                            ) : null}
                          </Pressable>
                        );
                      })}
                    </View>
                  ) : null}
                </View>

                <View style={styles.twoColItem}>
                  <Text style={styles.fieldEyebrow}>PRIORITY</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Select priority"
                    onPress={() =>
                      setOpenDropdown((prev) =>
                        prev === 'priority' ? null : 'priority'
                      )
                    }
                    style={[
                      styles.dropdownTrigger,
                      openDropdown === 'priority' && styles.dropdownTriggerOpen,
                    ]}
                  >
                    <Text style={styles.dropdownValueText} numberOfLines={1}>
                      {PRIORITY_OPTIONS.find((o) => o.id === formPriority)
                        ?.label ?? 'Medium'}
                    </Text>
                    <AppIcon
                      name="chevron-down"
                      color={palette.muted}
                      size={16}
                    />
                  </Pressable>

                  {openDropdown === 'priority' ? (
                    <View style={styles.dropdownMenu}>
                      {PRIORITY_OPTIONS.map((opt) => {
                        const active = formPriority === opt.id;
                        return (
                          <Pressable
                            key={opt.id}
                            accessibilityRole="radio"
                            accessibilityState={{ checked: active }}
                            onPress={() => {
                              setFormPriority(opt.id);
                              setOpenDropdown(null);
                            }}
                            style={[
                              styles.dropdownOption,
                              active && styles.dropdownOptionActive,
                            ]}
                          >
                            <Text
                              style={[
                                styles.dropdownOptionText,
                                active && styles.dropdownOptionTextActive,
                              ]}
                            >
                              {opt.label}
                            </Text>
                            {active ? (
                              <AppIcon
                                name="check"
                                color={palette.primary}
                                size={14}
                              />
                            ) : null}
                          </Pressable>
                        );
                      })}
                    </View>
                  ) : null}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldEyebrow}>TAGS</Text>
                <TextInput
                  accessibilityLabel="Task tags"
                  value={formTagsText}
                  onChangeText={setFormTagsText}
                  placeholder="dev, finance (max 5)"
                  placeholderTextColor={palette.muted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  maxLength={120}
                  style={styles.modalInput}
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              {editingTaskObj ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => handleRequestDelete(editingTaskObj)}
                  style={styles.dangerTextBtn}
                >
                  <Text style={styles.dangerTextLabel}>Delete</Text>
                </Pressable>
              ) : null}

              <Pressable
                accessibilityRole="button"
                onPress={closeTaskModal}
                style={styles.secondaryBtn}
              >
                <Text style={styles.secondaryBtnText}>Cancel</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                disabled={isSaving || !formTitle.trim()}
                onPress={() => {
                  void saveTaskModal();
                }}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  pressed && styles.newTaskButtonPressed,
                  (isSaving || !formTitle.trim()) && { opacity: 0.5 },
                ]}
              >
                <Text style={styles.primaryBtnText}>
                  {isSaving ? 'Saving…' : 'Save'}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
