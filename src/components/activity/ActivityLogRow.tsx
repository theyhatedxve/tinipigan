import { Text, View } from 'react-native';

import { AppIcon } from '../AppIcon';
import type { ActivityLogEntry } from '../../logic/activity/activityLogRepository';
import {
  formatRelativeTime,
  formatTimeOfDay,
} from '../../logic/activity/useActivityLog';
import type { ActivityLogStyles } from '../../styles/activityLog.styles';
import {
  ACTION_LABELS,
  CATEGORY_LABELS,
  getActionTint,
  getCategoryAccent,
} from './activityVisuals';

type ActivityLogRowProps = {
  entry: ActivityLogEntry;
  isDark: boolean;
  isFirst: boolean;
  isLast: boolean;
  isTodaySection: boolean;
  showCategoryTag: boolean;
  styles: ActivityLogStyles;
};

export function ActivityLogRow({
  entry,
  isDark,
  isFirst,
  isLast,
  isTodaySection,
  showCategoryTag,
  styles,
}: ActivityLogRowProps) {
  const tint = getActionTint(entry.action, isDark);
  const categoryAccent = getCategoryAccent(entry.category, isDark);
  const primaryTime = isTodaySection
    ? formatRelativeTime(entry.timestampMs)
    : formatTimeOfDay(entry.timestampMs);
  const secondaryTime = isTodaySection
    ? formatTimeOfDay(entry.timestampMs)
    : null;

  return (
    <View
      accessible
      accessibilityLabel={`${entry.title}, ${entry.detail}, ${ACTION_LABELS[entry.action]}, ${primaryTime}`}
      style={[
        styles.rowCard,
        isFirst && styles.rowCardFirst,
        isLast && styles.rowCardLast,
        !isFirst && styles.rowDivider,
      ]}
    >
      <View style={styles.timelineCol}>
        <View
          style={[
            styles.iconBox,
            { backgroundColor: tint.bg, borderColor: tint.border },
          ]}
        >
          <AppIcon name={entry.icon} size={18} color={tint.color} />
        </View>
        {!isLast ? <View style={styles.timelineConnector} /> : null}
      </View>

      <View style={styles.rowBody}>
        <View style={styles.rowTopLine}>
          <Text style={styles.rowTitle} numberOfLines={1}>
            {entry.title}
          </Text>
          <View style={styles.rowTimeCol}>
            <Text style={styles.rowTimePrimary}>{primaryTime}</Text>
            {secondaryTime ? (
              <Text style={styles.rowTimeSecondary}>{secondaryTime}</Text>
            ) : null}
          </View>
        </View>

        <Text style={styles.rowDetail} numberOfLines={2}>
          {entry.detail}
        </Text>

        <View style={styles.rowBadgeLine}>
          <View
            style={[
              styles.actionBadge,
              { backgroundColor: tint.bg, borderColor: tint.border },
            ]}
          >
            <Text style={[styles.actionBadgeText, { color: tint.color }]}>
              {ACTION_LABELS[entry.action]}
            </Text>
          </View>
          {showCategoryTag ? (
            <View
              style={[
                styles.categoryTag,
                { backgroundColor: categoryAccent.bg },
              ]}
            >
              <Text
                style={[
                  styles.categoryTagText,
                  { color: categoryAccent.color },
                ]}
              >
                {CATEGORY_LABELS[entry.category]}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}
