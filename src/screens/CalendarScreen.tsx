import { useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { CalendarDayModal } from '../components/CalendarDayModal';
import { CalendarHero } from '../components/CalendarHero';
import { CalendarSnapshots } from '../components/CalendarSnapshots';
import { CalendarViews } from '../components/CalendarViews';
import { SkeletonCalendar } from '../components/LoadingSkeleton';
import { ScreenTransition } from '../components/ScreenTransition';
import { TaskFormModal } from '../components/TaskFormModal';
import { usePreferences } from '../context/PreferencesContext';
import { useScheduleCalendar } from '../logic/calendar/useScheduleCalendar';
import { getCalendarStyles } from '../styles/calendar.styles';

export function CalendarScreen() {
  const { palette, isDark, preferences } = usePreferences();
  const insets = useSafeAreaInsets();
  const styles = getCalendarStyles(palette, isDark, preferences.largeText);
  const cal = useScheduleCalendar();
  const [dayPreviewOpen, setDayPreviewOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    try {
      setRefreshing(true);
      await cal.refresh();
    } finally {
      setRefreshing(false);
    }
  }

  const snapshotTitle =
    cal.viewMode === 'week'
      ? 'This week'
      : cal.viewMode === 'year'
        ? 'This year'
        : 'This month';

  return (
    <View
      style={[
        styles.safeArea,
        { paddingTop: Math.max(insets.top, 12) + 12 },
      ]}
    >
      <View style={styles.screenContainer}>
        <CalendarHero
          viewMode={cal.viewMode}
          styles={styles}
          primaryTextColor={palette.primaryText}
          onChangeViewMode={cal.setViewMode}
          onJumpToToday={cal.jumpToToday}
          onAddTask={() => cal.openAddTaskModal()}
        />

        <View style={styles.searchBox}>
          <AppIcon name="search" color={palette.muted} size={17} />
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
              hitSlop={6}
              onPress={() => cal.setSearchQuery('')}
            >
              <AppIcon name="x" color={palette.muted} size={16} />
            </Pressable>
          ) : null}
        </View>

        {cal.isLoading ? (
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <SkeletonCalendar />
          </ScrollView>
        ) : (
          <ScreenTransition style={{ flex: 1 }}>
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={handleRefresh}
                  tintColor={palette.primary}
                  colors={[palette.primary]}
                />
              }
            >
            <View style={styles.calendarCard}>
              <View style={styles.periodBar}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Previous period"
                  hitSlop={8}
                  onPress={() => cal.stepPeriod(-1)}
                  style={styles.periodNavBtn}
                >
                  <AppIcon
                    name="chevron-left"
                    color={palette.text}
                    size={17}
                  />
                </Pressable>

                <View style={styles.periodTitleGroup}>
                  <Text style={styles.periodTitle}>{cal.periodHeading}</Text>
                  <Text style={styles.periodCounts}>
                    {cal.periodStats.openCount} open ·{' '}
                    {cal.periodStats.completedCount} done
                  </Text>
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Next period"
                  hitSlop={8}
                  onPress={() => cal.stepPeriod(1)}
                  style={styles.periodNavBtn}
                >
                  <AppIcon
                    name="chevron-right"
                    color={palette.text}
                    size={17}
                  />
                </Pressable>
              </View>

              <CalendarViews
                cal={cal}
                styles={styles}
                primaryColor={palette.primary}
                onSelectDay={(dateKey) => {
                  cal.setSelectedDateKey(dateKey);
                  setDayPreviewOpen(true);
                }}
              />
            </View>

            <CalendarSnapshots
              cal={cal}
              snapshotTitle={snapshotTitle}
              styles={styles}
            />
            </ScrollView>
          </ScreenTransition>
        )}
      </View>

      <CalendarDayModal
        visible={dayPreviewOpen}
        cal={cal}
        mutedColor={palette.muted}
        styles={styles}
        onClose={() => setDayPreviewOpen(false)}
        onAddTask={(dateKey) => cal.openAddTaskModal(dateKey)}
      />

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
    </View>
  );
}
