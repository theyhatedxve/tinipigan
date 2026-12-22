import { useState } from 'react';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { TaskFormModal } from '../components/TaskFormModal';
import { usePreferences } from '../context/PreferencesContext';
import {
  useScheduleCalendar,
  type ScheduleViewMode,
} from '../logic/calendar/useScheduleCalendar';
import { formatMinorToMoney } from '../logic/finance/moneyMath';
import {
  formatDueBadge,
  getPriorityLabel,
  isTaskOverdue,
} from '../logic/tasks/taskLogic';
import { getCalendarStyles } from '../styles/calendar.styles';

const WEEKDAY_LABELS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const VIEW_MODES: { key: ScheduleViewMode; label: string }[] = [
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'year', label: 'Year' },
];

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

export function CalendarScreen() {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getCalendarStyles(palette, isDark, preferences.largeText);
  const cal = useScheduleCalendar();
  const [dayPreviewOpen, setDayPreviewOpen] = useState(false);

  const selectedDayTasks = cal.tasksByDate.get(cal.selectedDateKey) ?? [];
  const selectedDayIncome = cal.incomeByDate.get(cal.selectedDateKey) ?? [];
  const selectedDayMedRefills =
    cal.medicineRefillsByDate.get(cal.selectedDateKey) ?? [];

  const summaryEyebrow =
    cal.viewMode === 'week'
      ? 'WEEK SUMMARY'
      : cal.viewMode === 'year'
        ? 'YEAR SUMMARY'
        : 'MONTH SUMMARY';
  const snapshotTitle =
    cal.viewMode === 'week'
      ? 'This week'
      : cal.viewMode === 'year'
        ? 'This year'
        : 'This month';

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screenContainer}>
        {/* Deep Purple Calendar Hero */}
        <View style={styles.heroCard}>
          <View style={styles.heroWaveOuter} />

          <View style={styles.headerRow}>
            <View style={styles.headerTextGroup}>
              <Text accessibilityRole="header" style={styles.headerTitle}>
                Calendar
              </Text>
              <Text style={styles.headerSubtitle}>
                Tasks, income &amp; refills across your schedule.
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add task from calendar"
              onPress={() => cal.openAddTaskModal()}
              style={({ pressed }) => [
                styles.addIconButton,
                pressed && styles.primaryActionPressed,
              ]}
            >
              <AppIcon name="plus" color="#FFFFFF" size={20} />
            </Pressable>
          </View>

          {/* Week / Month / Year + < Today > Controls */}
          <View style={styles.controlsRow}>
            <View style={styles.segmentedWrap}>
              {VIEW_MODES.map((m) => {
                const active = cal.viewMode === m.key;
                return (
                  <Pressable
                    key={m.key}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => cal.setViewMode(m.key)}
                    style={[
                      styles.segmentedBtn,
                      active && styles.segmentedBtnActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentedText,
                        active && styles.segmentedTextActive,
                      ]}
                    >
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.navCluster}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Previous period"
                onPress={() => cal.stepPeriod(-1)}
                style={styles.navStepBtn}
              >
                <AppIcon name="chevron-left" color="#FFFFFF" size={16} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={cal.jumpToToday}
                style={styles.todayBtn}
              >
                <Text style={styles.todayBtnText}>Today</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Next period"
                onPress={() => cal.stepPeriod(1)}
                style={styles.navStepBtn}
              >
                <AppIcon name="chevron-right" color="#FFFFFF" size={16} />
              </Pressable>
            </View>
          </View>
        </View>

        {/* Search */}
        <View style={styles.searchBox}>
          <AppIcon name="search" color={palette.muted} size={16} />
          <TextInput
            accessibilityLabel="Search calendar"
            value={cal.searchQuery}
            onChangeText={cal.setSearchQuery}
            placeholder="Search tasks or income"
            placeholderTextColor={palette.muted}
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.searchInput}
          />
          {cal.searchQuery ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => cal.setSearchQuery('')}
            >
              <AppIcon name="x" color={palette.muted} size={16} />
            </Pressable>
          ) : null}
        </View>

        {cal.isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator color={palette.primary} size="large" />
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Main Schedule Card */}
            <View style={styles.calendarCard}>
              <View style={styles.periodBar}>
                <Text style={styles.periodTitle}>{cal.periodHeading}</Text>
                <View style={styles.periodCountsPill}>
                  <Text style={styles.periodCounts}>
                    {cal.periodStats.openCount} open ·{' '}
                    {cal.periodStats.completedCount} done
                  </Text>
                </View>
              </View>

              {/* MONTH VIEW */}
              {cal.viewMode === 'month' ? (
                <>
                  <View style={styles.weekdayRow}>
                    {WEEKDAY_LABELS.map((day) => (
                      <Text key={day} style={styles.weekdayLabel}>
                        {day}
                      </Text>
                    ))}
                  </View>

                  <View style={styles.monthGrid}>
                    {cal.monthCells.map((cell) => {
                      const dayTasks = cal.tasksByDate.get(cell.dateKey) ?? [];
                      const dayInc = cal.incomeByDate.get(cell.dateKey) ?? [];
                      const selected = cal.selectedDateKey === cell.dateKey;

                      return (
                        <Pressable
                          key={cell.dateKey}
                          accessibilityRole="button"
                          onPress={() => {
                            cal.setSelectedDateKey(cell.dateKey);
                            setDayPreviewOpen(true);
                          }}
                          style={[
                            styles.dayCell,
                            selected && styles.dayCellSelected,
                          ]}
                        >
                          <View
                            style={[
                              styles.dayNumberCircle,
                              cell.isToday && styles.dayNumberCircleToday,
                            ]}
                          >
                            <Text
                              style={[
                                styles.dayNumberText,
                                !cell.inCurrentMonth && styles.dayNumberMuted,
                                cell.isToday && styles.dayNumberTodayText,
                              ]}
                            >
                              {cell.date.getDate()}
                            </Text>
                          </View>

                          {dayTasks.length > 0 ||
                          dayInc.length > 0 ||
                          (cal.medicineRefillsByDate.get(cell.dateKey)
                            ?.length ?? 0) > 0 ? (
                            <View style={styles.dotsRow}>
                              {dayTasks.slice(0, 2).map((t) => (
                                <View
                                  key={t.id}
                                  style={
                                    t.status === 'done'
                                      ? styles.dotTaskDone
                                      : t.priority === 'high'
                                        ? styles.dotTaskHigh
                                        : styles.dotTaskMed
                                  }
                                />
                              ))}
                              {dayInc.length > 0 ? (
                                <View style={styles.dotIncome} />
                              ) : null}
                              {(cal.medicineRefillsByDate.get(cell.dateKey)
                                ?.length ?? 0) > 0 ? (
                                <View
                                  style={[
                                    styles.dotTaskMed,
                                    { backgroundColor: palette.ctaPrimary },
                                  ]}
                                />
                              ) : null}
                            </View>
                          ) : null}
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              ) : null}

              {/* WEEK VIEW */}
              {cal.viewMode === 'week' ? (
                <View style={styles.weekList}>
                  {cal.weekCells.map((cell) => {
                    const dayTasks = cal.tasksByDate.get(cell.dateKey) ?? [];
                    const dayInc = cal.incomeByDate.get(cell.dateKey) ?? [];
                    const dayName = WEEKDAY_LABELS[cell.date.getDay()];

                    return (
                      <View key={cell.dateKey} style={styles.weekDayRow}>
                        <View style={styles.weekDayCol}>
                          <Text style={styles.weekDayName}>{dayName}</Text>
                          <View
                            style={[
                              styles.dayNumberCircle,
                              cell.isToday && styles.dayNumberCircleToday,
                            ]}
                          >
                            <Text
                              style={[
                                styles.dayNumberText,
                                cell.isToday && styles.dayNumberTodayText,
                              ]}
                            >
                              {cell.date.getDate()}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.weekDayItems}>
                          {dayTasks.length === 0 &&
                          dayInc.length === 0 &&
                          (cal.medicineRefillsByDate.get(cell.dateKey)
                            ?.length ?? 0) === 0 ? (
                            <Text style={styles.weekEmptyText}>No plans</Text>
                          ) : (
                            <>
                              {dayTasks.map((task) => {
                                const done = task.status === 'done';
                                return (
                                  <Pressable
                                    key={task.id}
                                    accessibilityRole="button"
                                    onPress={() =>
                                      router.push(`/tasks/${task.id}`)
                                    }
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
                                    <Text style={styles.scheduleItemBadge}>
                                      {done
                                        ? 'Done'
                                        : getPriorityLabel(task.priority)}
                                    </Text>
                                  </Pressable>
                                );
                              })}

                              {dayInc.map((inc) => (
                                <Pressable
                                  key={inc.id}
                                  accessibilityRole="button"
                                  onPress={() => router.push('/finance')}
                                  style={[
                                    styles.scheduleItemPill,
                                    styles.scheduleItemPillIncome,
                                  ]}
                                >
                                  <Text
                                    style={styles.scheduleItemTitle}
                                    numberOfLines={1}
                                  >
                                    {inc.memo || 'Income'}
                                  </Text>
                                  <Text
                                    style={[
                                      styles.scheduleItemBadge,
                                      styles.scheduleItemBadgeIncome,
                                    ]}
                                  >
                                    +
                                    {formatMinorToMoney(
                                      inc.amountMinor,
                                      inc.currencyCode
                                    )}
                                  </Text>
                                </Pressable>
                              ))}

                              {(
                                cal.medicineRefillsByDate.get(cell.dateKey) ??
                                []
                              ).map((medRefill) => (
                                <Pressable
                                  key={`wk_med_${medRefill.id}`}
                                  accessibilityRole="button"
                                  onPress={() => router.push('/medicine')}
                                  style={[
                                    styles.scheduleItemPill,
                                    styles.scheduleItemPillMed,
                                  ]}
                                >
                                  <Text
                                    style={styles.scheduleItemTitle}
                                    numberOfLines={1}
                                  >
                                    Buy {medRefill.name}
                                  </Text>
                                  <Text
                                    style={[
                                      styles.scheduleItemBadge,
                                      styles.scheduleItemBadgeMed,
                                    ]}
                                  >
                                    ~{medRefill.daysRemaining}d left
                                  </Text>
                                </Pressable>
                              ))}
                            </>
                          )}
                        </View>
                      </View>
                    );
                  })}
                </View>
              ) : null}

              {/* YEAR VIEW */}
              {cal.viewMode === 'year' ? (
                <View style={styles.yearGrid}>
                  {cal.yearMonths.map((month) => (
                    <Pressable
                      key={month.monthIndex}
                      accessibilityRole="button"
                      onPress={() => cal.openMonthFromYear(month.monthIndex)}
                      style={({ pressed }) => [
                        styles.yearMonthCard,
                        pressed && styles.cardPressed,
                      ]}
                    >
                      <Text style={styles.yearMonthTitle}>{month.label}</Text>
                      <Text style={styles.yearMonthSub}>
                        {month.openTasks} open{' '}
                        {month.openTasks === 1 ? 'task' : 'tasks'}
                      </Text>
                      <Text style={styles.yearMonthIncome}>
                        {formatMinorToMoney(
                          month.incomeMinor,
                          month.currencyCode
                        )}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}

              {/* Period Summary Footer + Add Task CTA */}
              <View style={styles.summaryFooter}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.summaryEyebrow}>{summaryEyebrow}</Text>
                  <Text style={styles.summaryHeading}>Activity planned</Text>
                </View>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => cal.openAddTaskModal()}
                  style={({ pressed }) => [
                    styles.primaryAction,
                    pressed && styles.primaryActionPressed,
                  ]}
                >
                  <Text style={styles.primaryActionLabel}>+ Add task</Text>
                </Pressable>
              </View>
            </View>

            {/* Snapshot Card 1: This month / week / year */}
            <View style={styles.snapshotCard}>
              <View style={styles.snapshotHeader}>
                <View style={styles.snapshotIconTile}>
                  <AppIcon name="calendar" color={palette.primary} size={16} />
                </View>
                <Text style={styles.snapshotTitle}>{snapshotTitle}</Text>
              </View>

              <View style={styles.snapshotRow}>
                <Text style={styles.snapshotLabel}>Open tasks</Text>
                <Text style={styles.snapshotValue}>
                  {cal.periodStats.openCount}
                </Text>
              </View>
              <View style={styles.snapshotRow}>
                <Text style={styles.snapshotLabel}>Completed</Text>
                <Text style={styles.snapshotValue}>
                  {cal.periodStats.completedCount}
                </Text>
              </View>
              <View style={styles.snapshotRow}>
                <Text style={styles.snapshotLabel}>Income</Text>
                <Text style={styles.snapshotValue}>
                  {formatMinorToMoney(
                    cal.periodStats.incomeMinor,
                    cal.periodStats.currencyCode
                  )}
                </Text>
              </View>
            </View>

            {/* Snapshot Card 2: Upcoming tasks */}
            <View style={styles.snapshotCard}>
              <View style={styles.snapshotHeader}>
                <View style={styles.snapshotIconTile}>
                  <AppIcon name="clock" color={palette.primary} size={16} />
                </View>
                <Text style={styles.snapshotTitle}>Upcoming tasks</Text>
              </View>

              {cal.periodStats.upcomingTasks.length === 0 ? (
                <Text style={styles.snapshotLabel}>No upcoming due tasks.</Text>
              ) : (
                cal.periodStats.upcomingTasks.map((task) => {
                  const overdue = isTaskOverdue(task.status, task.dueAt);
                  return (
                    <Pressable
                      key={task.id}
                      accessibilityRole="button"
                      onPress={() => router.push(`/tasks/${task.id}`)}
                      style={styles.upcomingRow}
                    >
                      <View
                        style={
                          overdue || task.priority === 'high'
                            ? styles.dotTaskHigh
                            : styles.dotTaskMed
                        }
                      />
                      <Text style={styles.upcomingTitle} numberOfLines={1}>
                        {task.title}
                      </Text>
                      <Text style={styles.upcomingDate}>
                        {formatDueBadge(task.dueAt) ?? ''}
                      </Text>
                    </Pressable>
                  );
                })
              )}
            </View>

            {/* Snapshot Card 3: Needs attention */}
            <View style={styles.snapshotCard}>
              <View style={styles.snapshotHeader}>
                <AppIcon name="tasks" color={palette.primary} size={17} />
                <Text style={styles.snapshotTitle}>Needs attention</Text>
              </View>

              <View style={styles.snapshotRow}>
                <Text style={styles.snapshotLabel}>Overdue</Text>
                <Text
                  style={
                    cal.periodStats.overdueCount > 0
                      ? styles.snapshotDangerValue
                      : styles.snapshotValue
                  }
                >
                  {cal.periodStats.overdueCount}
                </Text>
              </View>
            </View>
          </ScrollView>
        )}
      </View>

      {/* Day Dues & Income Preview Pop-Up Modal */}
      <Modal
        visible={dayPreviewOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setDayPreviewOpen(false)}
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
                  {selectedDayMedRefills.length > 0
                    ? ` · ${selectedDayMedRefills.length} refill`
                    : ''}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close day preview"
                onPress={() => setDayPreviewOpen(false)}
                style={styles.modalCloseBtn}
              >
                <AppIcon name="x" color={palette.muted} size={18} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.modalBody}>
              {selectedDayTasks.length === 0 &&
              selectedDayIncome.length === 0 &&
              selectedDayMedRefills.length === 0 ? (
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
                          setDayPreviewOpen(false);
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
                          {done
                            ? 'Completed'
                            : getPriorityLabel(task.priority)}
                        </Text>
                      </Pressable>
                    );
                  })}

                  {selectedDayIncome.map((inc) => (
                    <Pressable
                      key={inc.id}
                      accessibilityRole="button"
                      onPress={() => {
                        setDayPreviewOpen(false);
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

                  {selectedDayMedRefills.map((medRefill) => (
                    <Pressable
                      key={`med_${medRefill.id}`}
                      accessibilityRole="button"
                      onPress={() => {
                        setDayPreviewOpen(false);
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
                onPress={() => setDayPreviewOpen(false)}
                style={styles.secondaryBtn}
              >
                <Text style={styles.secondaryBtnText}>Close</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setDayPreviewOpen(false);
                  cal.openAddTaskModal(cal.selectedDateKey);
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

      {/* Shared New Task Pop-Up Modal (identical to TasksScreen) */}
      <TaskFormModal
        visible={cal.taskModalOpen}
        isEditing={false}
        isSaving={cal.isSavingTask}
        title={cal.formTitle}
        onChangeTitle={cal.setFormTitle}
        description={cal.formDescription}
        onChangeDescription={cal.setFormDescription}
        dueDate={cal.formDueDate}
        onChangeDueDate={cal.setFormDueDate}
        onApplyDatePreset={cal.applyFormDatePreset}
        priority={cal.formPriority}
        onChangePriority={cal.setFormPriority}
        status={cal.formStatus}
        onChangeStatus={cal.setFormStatus}
        tagsText={cal.formTagsText}
        onChangeTagsText={cal.setFormTagsText}
        errorMessage={cal.formError}
        onClose={() => cal.setTaskModalOpen(false)}
        onSave={() => {
          void cal.saveNewTaskFromCalendar();
        }}
      />
    </SafeAreaView>
  );
}
