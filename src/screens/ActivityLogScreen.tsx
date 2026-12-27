import {
  Pressable,
  RefreshControl,
  SectionList,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActivityFilterBar } from '../components/activity/ActivityFilterBar';
import { ActivityLogRow } from '../components/activity/ActivityLogRow';
import { AppIcon } from '../components/AppIcon';
import { SkeletonListCard } from '../components/LoadingSkeleton';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import type { ActivityLogEntry } from '../logic/activity/activityLogRepository';
import {
  useActivityLog,
  type ActivityDateGroup,
} from '../logic/activity/useActivityLog';
import { getActivityLogStyles } from '../styles/activityLog.styles';

export function ActivityLogScreen() {
  const { status } = useAuth();
  return status === 'unlocked' ? <UnlockedActivityLogScreen /> : null;
}

function UnlockedActivityLogScreen() {
  const vm = useActivityLog();
  const { palette, isDark, preferences } = usePreferences();
  const styles = getActivityLogStyles(palette, isDark, preferences.largeText);
  const canClear = vm.totalCount > 0;

  const summaryLabel = vm.hasActiveFilters
    ? `Showing ${vm.entries.length} of ${vm.totalCount} ${vm.totalCount === 1 ? 'event' : 'events'}`
    : vm.totalCount > 0
      ? `${vm.totalCount} ${vm.totalCount === 1 ? 'event' : 'events'} · ${vm.todayCount} today`
      : null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={vm.goBack}
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
          >
            <AppIcon name="arrow-left" size={20} color={palette.text} />
          </Pressable>
          <View style={styles.titleWrap}>
            <Text accessibilityRole="header" style={styles.title}>
              Activity Log
            </Text>
            <View style={styles.privacyRow}>
              <AppIcon name="shield-check" size={12} color={palette.primary} />
              <Text style={styles.subtitle} numberOfLines={1}>
                On-device only · Never leaves your vault
              </Text>
            </View>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear Activity Log"
          disabled={!canClear}
          onPress={vm.confirmClear}
          style={({ pressed }) => [
            styles.clearBtn,
            !canClear && styles.clearBtnDisabled,
            pressed && canClear && styles.pressed,
          ]}
        >
          <AppIcon
            name="trash"
            size={14}
            color={canClear ? (isDark ? '#FB7185' : '#BE123C') : palette.muted}
          />
          <Text
            style={[
              styles.clearBtnText,
              !canClear && styles.clearBtnTextDisabled,
            ]}
          >
            Clear
          </Text>
        </Pressable>
      </View>

      <View style={styles.controlsWrap}>
        <View style={styles.searchRow}>
          <AppIcon name="search" size={16} color={palette.muted} />
          <TextInput
            value={vm.searchQuery}
            onChangeText={vm.setSearchQuery}
            placeholder="Search events, items, or categories..."
            placeholderTextColor={palette.muted}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
            clearButtonMode="never"
            accessibilityLabel="Search activity log"
            style={styles.searchInput}
          />
          {vm.searchQuery.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => vm.setSearchQuery('')}
              style={({ pressed }) => [
                styles.searchClearBtn,
                pressed && styles.pressed,
              ]}
            >
              <AppIcon name="x" size={14} color={palette.muted} />
            </Pressable>
          ) : null}
        </View>

        <ActivityFilterBar
          activeFilter={vm.filter}
          counts={vm.categoryCounts}
          onSelect={vm.setFilter}
          palette={palette}
          styles={styles}
        />

        {summaryLabel ? (
          <View style={styles.metaStrip}>
            <Text style={styles.metaText}>{summaryLabel}</Text>
            {vm.hasActiveFilters ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Reset filters"
                onPress={vm.clearFilters}
                style={({ pressed }) => [pressed && styles.pressed]}
              >
                <Text style={styles.resetFilterLink}>Reset filters</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>

      {vm.error ? (
        <View style={styles.errorBanner} accessibilityRole="alert">
          <AppIcon
            name="shield-check"
            size={16}
            color={isDark ? '#FB7185' : '#BE123C'}
          />
          <Text style={styles.errorText}>{vm.error}</Text>
        </View>
      ) : null}

      {vm.isLoading ? (
        <View style={styles.listContent}>
          <SkeletonListCard rows={6} />
        </View>
      ) : (
        <SectionList<ActivityLogEntry, ActivityDateGroup>
          sections={vm.groupedEntries}
          keyExtractor={(item) => item.id}
          stickySectionHeadersEnabled={false}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={vm.isRefreshing}
              onRefresh={vm.refresh}
              tintColor={palette.primary}
              colors={[palette.primary]}
            />
          }
          renderSectionHeader={({ section }) => {
            const isFirstSection = vm.groupedEntries[0]?.key === section.key;
            return (
              <View
                style={[
                  styles.sectionHeader,
                  isFirstSection && styles.sectionHeaderFirst,
                ]}
              >
                <Text style={styles.sectionTitle}>{section.label}</Text>
                <View style={styles.sectionCountPill}>
                  <Text style={styles.sectionCountText}>
                    {section.count} {section.count === 1 ? 'event' : 'events'}
                  </Text>
                </View>
              </View>
            );
          }}
          renderItem={({ item, index, section }) => (
            <ActivityLogRow
              entry={item}
              isDark={isDark}
              isFirst={index === 0}
              isLast={index === section.data.length - 1}
              isTodaySection={section.key === 'today'}
              showCategoryTag={vm.filter === 'all'}
              styles={styles}
            />
          )}
          ListEmptyComponent={
            vm.hasActiveFilters ? (
              <View style={styles.emptyCard}>
                <View style={styles.emptyIcon}>
                  <AppIcon name="search" size={24} color={palette.primary} />
                </View>
                <Text style={styles.emptyTitle}>No matching activity</Text>
                <Text style={styles.emptyBody}>
                  Try a different search term or clear your category filter to
                  see all local events.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Reset filters"
                  onPress={vm.clearFilters}
                  style={({ pressed }) => [
                    styles.emptyActionBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.emptyActionBtnText}>Reset filters</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.emptyCard}>
                <View style={styles.emptyIcon}>
                  <AppIcon name="clock" size={24} color={palette.primary} />
                </View>
                <Text style={styles.emptyTitle}>
                  Your activity timeline is clear
                </Text>
                <Text style={styles.emptyBody}>
                  Security checks, vault changes, notes, tasks, finance updates,
                  and encrypted backups will appear here as you use Tinipigan.
                </Text>
              </View>
            )
          }
        />
      )}
    </SafeAreaView>
  );
}
