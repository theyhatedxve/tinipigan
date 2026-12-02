import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AppIcon } from './AppIcon';
import { usePreferences } from '../context/PreferencesContext';
import type { TaskPriority, TaskStatus } from '../logic/tasks/taskLogic';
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

export type TaskFormModalProps = {
  visible: boolean;
  isEditing: boolean;
  isSaving: boolean;
  title: string;
  onChangeTitle: (val: string) => void;
  description: string;
  onChangeDescription: (val: string) => void;
  dueDate: string;
  onChangeDueDate: (val: string) => void;
  onApplyDatePreset: (daysFromToday: number) => void;
  priority: TaskPriority;
  onChangePriority: (val: TaskPriority) => void;
  status: TaskStatus;
  onChangeStatus: (val: TaskStatus) => void;
  tagsText: string;
  onChangeTagsText: (val: string) => void;
  errorMessage: string | null;
  onClose: () => void;
  onSave: () => void;
  onDelete?: () => void;
};

export function TaskFormModal({
  visible,
  isEditing,
  isSaving,
  title,
  onChangeTitle,
  description,
  onChangeDescription,
  dueDate,
  onChangeDueDate,
  onApplyDatePreset,
  priority,
  onChangePriority,
  status,
  onChangeStatus,
  tagsText,
  onChangeTagsText,
  errorMessage,
  onClose,
  onSave,
  onDelete,
}: TaskFormModalProps) {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getTasksStyles(palette, isDark, preferences.largeText);
  const [openDropdown, setOpenDropdown] = useState<
    'status' | 'priority' | null
  >(null);

  function handleClose() {
    setOpenDropdown(null);
    onClose();
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalOverlay}
      >
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {isEditing ? 'Edit task' : 'New task'}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={handleClose}
              style={styles.rowActionBtn}
            >
              <AppIcon name="x" color={palette.muted} size={18} />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.modalBody}
            keyboardShouldPersistTaps="handled"
          >
            {errorMessage ? (
              <View style={styles.errorBanner} accessibilityRole="alert">
                <Text style={styles.errorBannerText}>{errorMessage}</Text>
              </View>
            ) : null}

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldEyebrow}>TITLE</Text>
              <TextInput
                accessibilityLabel="Task title"
                value={title}
                onChangeText={onChangeTitle}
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
                value={description}
                onChangeText={onChangeDescription}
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
                value={dueDate}
                onChangeText={onChangeDueDate}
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
                  onPress={() => onApplyDatePreset(0)}
                  style={styles.presetButton}
                >
                  <Text style={styles.presetButtonLabel}>Today</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onApplyDatePreset(1)}
                  style={styles.presetButton}
                >
                  <Text style={styles.presetButtonLabel}>Tomorrow</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onApplyDatePreset(7)}
                  style={styles.presetButton}
                >
                  <Text style={styles.presetButtonLabel}>+7 Days</Text>
                </Pressable>
                {dueDate ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => onChangeDueDate('')}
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
                    {STATUS_OPTIONS.find((o) => o.id === status)?.label ??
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
                      const active = status === opt.id;
                      return (
                        <Pressable
                          key={opt.id}
                          accessibilityRole="radio"
                          accessibilityState={{ checked: active }}
                          onPress={() => {
                            onChangeStatus(opt.id);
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
                    {PRIORITY_OPTIONS.find((o) => o.id === priority)?.label ??
                      'Medium'}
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
                      const active = priority === opt.id;
                      return (
                        <Pressable
                          key={opt.id}
                          accessibilityRole="radio"
                          accessibilityState={{ checked: active }}
                          onPress={() => {
                            onChangePriority(opt.id);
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
                value={tagsText}
                onChangeText={onChangeTagsText}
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
            {isEditing && onDelete ? (
              <Pressable
                accessibilityRole="button"
                onPress={onDelete}
                style={styles.dangerTextBtn}
              >
                <Text style={styles.dangerTextLabel}>Delete</Text>
              </Pressable>
            ) : null}

            <Pressable
              accessibilityRole="button"
              onPress={handleClose}
              style={styles.secondaryBtn}
            >
              <Text style={styles.secondaryBtnText}>Cancel</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              disabled={isSaving || !title.trim()}
              onPress={() => {
                setOpenDropdown(null);
                onSave();
              }}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.newTaskButtonPressed,
                (isSaving || !title.trim()) && { opacity: 0.5 },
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
  );
}
