import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Clock } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import { triggerHaptic } from '../logic/utils/haptics';
import { scaleFontSize } from '../styles/theme';
import { AppDialog } from './AppDialog';
import { AppIcon } from './AppIcon';
import { SimpleClockPickerModal, formatDisplayTime } from './DateTimePickerModals';

type Props = {
  visible: boolean;
  medicineName: string;
  onDismiss: () => void;
  onConfirmTakenTime: (hour24: number, minute: number) => void;
};

/**
 * Shown right after adding a medicine to ask whether the user already took a dose
 * today and record the exact time it was taken.
 */
export function MedicineTakenPrompt({
  visible,
  medicineName,
  onDismiss,
  onConfirmTakenTime,
}: Props) {
  const { palette, isDark, preferences } = usePreferences();
  const softBg = isDark ? '#1A1328' : '#F4F0FA';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const now = new Date();
  const [hour, setHour] = useState(now.getHours());
  const [minute, setMinute] = useState(now.getMinutes());
  const [clockOpen, setClockOpen] = useState(false);

  return (
    <>
      <AppDialog
        visible={visible}
        onClose={onDismiss}
        variant="dialog"
        title={`Already took ${medicineName}?`}
        subtitle="If you already took a dose today, pick the time you took it so your schedule and stock stay accurate."
        footer={
          <>
            <Pressable
              accessibilityRole="button"
              onPress={onDismiss}
              style={({ pressed }) => [styles.secondaryBtn, { backgroundColor: softBg }, pressed && styles.pressed]}
            >
              <Text style={[styles.secondaryText, { color: palette.text, fontSize: size(14) }]}>Not yet</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                triggerHaptic('success');
                onConfirmTakenTime(hour, minute);
              }}
              style={({ pressed }) => [styles.primaryBtn, { backgroundColor: palette.primary }, pressed && styles.pressed]}
            >
              <Text style={[styles.primaryText, { color: palette.primaryText, fontSize: size(14) }]}>
                Log taken time
              </Text>
            </Pressable>
          </>
        }
      >
        <View style={styles.body}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Pick time medicine was taken"
            onPress={() => setClockOpen(true)}
            style={[styles.timeRow, { backgroundColor: softBg, borderColor: palette.border }]}
          >
            <View style={styles.timeLeft}>
              <Clock size={17} color={palette.primary} strokeWidth={2.2} />
              <Text style={[styles.timeLabel, { color: palette.text, fontSize: size(14) }]}>Time taken</Text>
            </View>
            <View style={styles.timeRight}>
              <Text style={[styles.timeVal, { color: palette.primary, fontSize: size(15) }]}>
                {formatDisplayTime(hour, minute)}
              </Text>
              <AppIcon name="chevron-right" size={16} color={palette.muted} />
            </View>
          </Pressable>
        </View>
      </AppDialog>

      <SimpleClockPickerModal
        visible={clockOpen}
        hour24={hour}
        minute={minute}
        onSelect={(h, m) => { setHour(h); setMinute(m); }}
        onClose={() => setClockOpen(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 18, paddingBottom: 12 },
  timeRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 14, minHeight: 52, borderRadius: 15, borderWidth: StyleSheet.hairlineWidth,
  },
  timeLeft: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  timeLabel: { fontWeight: '600' },
  timeRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  timeVal: { fontWeight: '800', fontVariant: ['tabular-nums'] },
  secondaryBtn: { flex: 1, minHeight: 46, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontWeight: '700' },
  primaryBtn: { flex: 1.35, minHeight: 46, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontWeight: '800' },
  pressed: { opacity: 0.74 },
});
