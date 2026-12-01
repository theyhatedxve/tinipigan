import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../components/AppButton';
import { RelatedRecordsSection } from '../components/RelatedRecordsSection';
import { getStatusLabel, type TaskStatus } from '../logic/tasks/taskLogic';
import { useTaskEditor } from '../logic/tasks/useTaskEditor';
import { tasksStyles as styles } from '../styles/tasks.styles';
import { colors } from '../styles/theme';

export type TaskEditorScreenProps = {
  taskId?: string;
};

const STATUS_OPTIONS: TaskStatus[] = ['open', 'in_progress', 'done'];

export function TaskEditorScreen({ taskId }: TaskEditorScreenProps) {
  const {
    isCreatingNew,
    title,
    setTitle,
    description,
    setDescription,
    status,
    setStatus,
    dueDateText,
    setDueDateText,
    dueTimeText,
    setDueTimeText,
    reminderEnabled,
    setReminderEnabled,
    checklist,
    newStepText,
    setNewStepText,
    isLoading,
    isSaving,
    notFound,
    errorMessage,
    applyDatePreset,
    clearDueDate,
    handleAddChecklistStep,
    handleToggleChecklistStep,
    handleRemoveChecklistStep,
    handleSave,
    handleDelete,
    goBackToList,
  } = useTaskEditor(taskId);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerState}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (notFound) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerState}>
          <Text style={styles.emptyTitle}>Task not found</Text>
          <Text style={styles.emptyMessage}>
            This task may have been deleted.
          </Text>
          <View style={styles.headerRow}>
            <AppButton title="Back to Tasks" onPress={goBackToList} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.editorKeyboardWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.editorTopBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancel and go back"
            onPress={goBackToList}
            style={styles.topBarButton}
          >
            <Text style={styles.topBarBackLabel}>← Back</Text>
          </Pressable>

          <View style={styles.topBarActionGroup}>
            {!isCreatingNew ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Delete task"
                onPress={handleDelete}
                style={styles.topBarButton}
              >
                <Text style={styles.topBarDeleteLabel}>Delete</Text>
              </Pressable>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Save task"
              disabled={isSaving}
              onPress={handleSave}
              style={({ pressed }) => [
                styles.primaryAction,
                pressed && styles.primaryActionPressed,
              ]}
            >
              <Text style={styles.primaryActionLabel}>
                {isSaving ? 'Saving...' : 'Save'}
              </Text>
            </Pressable>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.editorScrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {errorMessage ? (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorBannerText}>{errorMessage}</Text>
            </View>
          ) : null}

          <View style={styles.sectionCard}>
            <Text style={styles.fieldLabel}>Title</Text>
            <TextInput
              accessibilityLabel="Task title"
              onChangeText={setTitle}
              placeholder="What needs to get done?"
              placeholderTextColor={colors.muted}
              style={styles.textInput}
              value={title}
            />

            <Text style={styles.fieldLabel}>Details (optional)</Text>
            <TextInput
              accessibilityLabel="Task details"
              multiline
              onChangeText={setDescription}
              placeholder="Extra notes or context..."
              placeholderTextColor={colors.muted}
              style={[styles.textInput, styles.descriptionInput]}
              value={description}
            />

            <Text style={styles.fieldLabel}>Status</Text>
            <View style={styles.statusRow}>
              {STATUS_OPTIONS.map((option) => {
                const selected = status === option;
                return (
                  <Pressable
                    key={option}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setStatus(option)}
                    style={[
                      styles.statusOption,
                      selected && styles.statusOptionActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusOptionLabel,
                        selected && styles.statusOptionLabelActive,
                      ]}
                    >
                      {getStatusLabel(option)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.fieldLabel}>Due Date & Reminder</Text>
            <View style={styles.presetRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() => applyDatePreset(0)}
                style={styles.presetButton}
              >
                <Text style={styles.presetButtonLabel}>Today</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() => applyDatePreset(1)}
                style={styles.presetButton}
              >
                <Text style={styles.presetButtonLabel}>Tomorrow</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() => applyDatePreset(7)}
                style={styles.presetButton}
              >
                <Text style={styles.presetButtonLabel}>+7 Days</Text>
              </Pressable>

              {dueDateText || dueTimeText ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={clearDueDate}
                  style={styles.presetButton}
                >
                  <Text style={styles.presetButtonLabel}>Clear</Text>
                </Pressable>
              ) : null}
            </View>

            <View style={styles.dueInputsRow}>
              <View style={styles.dueDateCol}>
                <Text style={styles.fieldLabel}>Date (YYYY-MM-DD)</Text>
                <TextInput
                  accessibilityLabel="Due date YYYY-MM-DD"
                  autoCapitalize="none"
                  autoCorrect={false}
                  onChangeText={setDueDateText}
                  placeholder="2026-12-05"
                  placeholderTextColor={colors.muted}
                  style={styles.textInput}
                  value={dueDateText}
                />
              </View>

              <View style={styles.dueTimeCol}>
                <Text style={styles.fieldLabel}>Time (24h)</Text>
                <TextInput
                  accessibilityLabel="Due time HH:MM"
                  autoCapitalize="none"
                  autoCorrect={false}
                  onChangeText={setDueTimeText}
                  placeholder="09:00"
                  placeholderTextColor={colors.muted}
                  style={styles.textInput}
                  value={dueTimeText}
                />
              </View>
            </View>

            {dueDateText.trim() ? (
              <View style={styles.reminderRow}>
                <View style={styles.reminderTextWrap}>
                  <Text style={styles.reminderTitle}>Local due reminder</Text>
                  <Text style={styles.reminderHint}>
                    Sends a private masked notification at the due time.
                  </Text>
                </View>
                <Switch
                  accessibilityLabel="Enable local due reminder"
                  onValueChange={setReminderEnabled}
                  trackColor={{
                    false: colors.border,
                    true: colors.primary,
                  }}
                  value={reminderEnabled}
                />
              </View>
            ) : null}
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.fieldLabel}>Checklist Steps</Text>
            <View style={styles.checklistAddRow}>
              <TextInput
                accessibilityLabel="New checklist step"
                onChangeText={setNewStepText}
                onSubmitEditing={handleAddChecklistStep}
                placeholder="Add a step..."
                placeholderTextColor={colors.muted}
                returnKeyType="done"
                style={styles.checklistInput}
                value={newStepText}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add checklist step"
                onPress={handleAddChecklistStep}
                style={({ pressed }) => [
                  styles.primaryAction,
                  pressed && styles.primaryActionPressed,
                ]}
              >
                <Text style={styles.primaryActionLabel}>Add</Text>
              </Pressable>
            </View>

            {checklist.map((step) => (
              <View key={step.id} style={styles.checklistRow}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: step.isDone }}
                  accessibilityLabel={step.label}
                  onPress={() => handleToggleChecklistStep(step.id)}
                  style={styles.checklistToggleArea}
                >
                  <View
                    style={[styles.checkbox, step.isDone && styles.checked]}
                  >
                    {step.isDone ? (
                      <Text style={styles.checkmark}>✓</Text>
                    ) : null}
                  </View>
                  <Text
                    style={[
                      styles.checklistLabel,
                      step.isDone && styles.completedTitle,
                    ]}
                  >
                    {step.label}
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove step ${step.label}`}
                  onPress={() => handleRemoveChecklistStep(step.id)}
                  style={styles.checklistRemoveBtn}
                >
                  <Text style={styles.deleteText}>✕</Text>
                </Pressable>
              </View>
            ))}
          </View>

          <AppButton
            disabled={isSaving}
            onPress={handleSave}
            title={isSaving ? 'Saving task...' : 'Save Task'}
          />

          <RelatedRecordsSection
            recordType="task"
            recordId={taskId ?? ''}
            enabled={!isCreatingNew && Boolean(taskId)}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
