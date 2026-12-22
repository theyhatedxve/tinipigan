import { router } from 'expo-router';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';

import type { useScheduleCalendar } from '../logic/calendar/useScheduleCalendar';
import { formatMinorToMoney } from '../logic/finance/moneyMath';
import { getPriorityLabel } from '../logic/tasks/taskLogic';
import type { getCalendarStyles } from '../styles/calendar.styles';
import { AppIcon } from './AppIcon';

type CalendarData = ReturnType<typeof useScheduleCalendar>;
type CalendarStyles = ReturnType<typeof getCalendarStyles>;

function formatDateHeading(dateKey: string): string {
  const parsed = new Date(`${dateKey}T12:00:00`);
  if (!Number.isFinite(parsed.getTime())) return dateKey;
  return parsed.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export type CalendarDayModalProps = {
  visible: boolean;
  cal: CalendarData;
  mutedColor: string;
  styles: CalendarStyles;
  onClose: () => void;
  onAddTask: (dateKey: string) => void;
};

export function CalendarDayModal({
  visible,
  cal,
  mutedColor,
  styles,
  onClose,
  onAddTask,
}: CalendarDayModalProps) {
  const selectedDayTasks = cal.tasksByDate.get(cal.selectedDateKey) ?? [];
  const selectedDayIncome = cal.incomeByDate.get(cal.selectedDateKey) ?? [];
  const selectedDayRefills =
    cal.medicineRefillsByDate.get(cal.selectedDateKey) ?? [];
  const isEmpty =
    selectedDayTasks.length === 0 &&
    selectedDayIncome.length === 0 &&
    selectedDayRefills.length === 0;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <View style={styles.modalTitleWrap}>
              <Text style={styles.modalTitle} numberOfLines={1}>
                {formatDateHeading(cal.selectedDateKey)}
              </Text>
              <Text style={styles.modalSubtitle}>
                {selectedDayTasks.length}{' '}
                {selectedDayTasks.length === 1 ? 'task' : 'tasks'} ·{' '}
                {selectedDayIncome.length}{' '}
                {selectedDayIncome.length === 1 ? 'income' : 'incomes'}
                {selectedDayRefills.length > 0
                  ? ` · ${selectedDayRefills.length} refill`
                  : ''}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close day preview"
              onPress={onClose}
              style={styles.modalCloseBtn}
            >
              <AppIcon name="x" color={mutedColor} size={18} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.modalBody}>
            {isEmpty ? (
              <Text style={styles.snapshotLabel}>
                No dues or income recorded for this date.
              </Text>
            ) : (
              <>
                {selectedDayTasks.map((task) => {
                  const done = task.status === 'done';
                  return (
                    <Pressable
                      key={task.id}
                      accessibilityRole="button"
                      onPress={() => {
                        onClose();
                        router.push(`/tasks/${task.id}`);
                      }}
                      style={[
                        styles.scheduleItemPill,
                        !done &&
                          task.priority === 'high' &&
                          styles.scheduleItemPillHigh,
                        !done &&
                          task.priority === 'medium' &&
                          styles.scheduleItemPillMed,
                      ]}
                    >
                      <Text
                        style={[
                          styles.scheduleItemTitle,
                          done && styles.scheduleItemTitleDone,
                        ]}
                        numberOfLines={1}
                      >
                        {task.title}
                      </Text>
                      <Text
                        style={[
                          styles.scheduleItemBadge,
                          !done &&
                            task.priority === 'high' &&
                            styles.scheduleItemBadgeHigh,
                          !done &&
                            task.priority === 'medium' &&
                            styles.scheduleItemBadgeMed,
                        ]}
                      >
                        {done ? 'Completed' : getPriorityLabel(task.priority)}
                      </Text>
                    </Pressable>
                  );
                })}

                {selectedDayIncome.map((inc) => (
                  <Pressable
                    key={inc.id}
                    accessibilityRole="button"
                    onPress={() => {
                      onClose();
                      router.push('/finance');
                    }}
                    style={[
                      styles.scheduleItemPill,
                      styles.scheduleItemPillIncome,
                    ]}
                  >
                    <Text style={styles.scheduleItemTitle} numberOfLines={1}>
                      {inc.memo || 'Income'}
                    </Text>
                    <Text
                      style={[
                        styles.scheduleItemBadge,
                        styles.scheduleItemBadgeIncome,
                      ]}
                    >
                      +{formatMinorToMoney(inc.amountMinor, inc.currencyCode)}
                    </Text>
                  </Pressable>
                ))}

                {selectedDayRefills.map((medRefill) => (
                  <Pressable
                    key={`med_${medRefill.id}`}
                    accessibilityRole="button"
                    onPress={() => {
                      onClose();
                      router.push('/medicine');
                    }}
                    style={[
                      styles.scheduleItemPill,
                      styles.scheduleItemPillMed,
                    ]}
                  >
                    <Text style={styles.scheduleItemTitle} numberOfLines={1}>
                      Buy {medRefill.name}
                    </Text>
                    <Text
                      style={[
                        styles.scheduleItemBadge,
                        styles.scheduleItemBadgeMed,
                      ]}
                    >
                      {medRefill.stockUnits} left (~{medRefill.daysRemaining}d)
                    </Text>
                  </Pressable>
                ))}
              </>
            )}
          </ScrollView>

          <View style={styles.modalFooter}>
            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              style={styles.secondaryBtn}
            >
              <Text style={styles.secondaryBtnText}>Close</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onClose();
                onAddTask(cal.selectedDateKey);
              }}
              style={({ pressed }) => [
                styles.primaryAction,
                pressed && styles.primaryActionPressed,
              ]}
            >
              <Text style={styles.primaryActionLabel}>+ Add task</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
