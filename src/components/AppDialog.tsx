import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePreferences } from '../context/PreferencesContext';
import { triggerHaptic } from '../logic/utils/haptics';
import { scaleFontSize } from '../styles/theme';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const DISMISS_DRAG_Y = 110;
const DISMISS_VELOCITY = 0.65;

export type AppDialogProps = {
  visible: boolean;
  onClose: () => void;
  variant?: 'sheet' | 'dialog';
  title?: string;
  subtitle?: string;
  badge?: ReactNode;
  headerRight?: ReactNode;
  footer?: ReactNode;
  draggable?: boolean;
  maxHeightPct?: `${number}%`;
  hideClose?: boolean;
  children: ReactNode;
};

export function AppDialog({
  visible,
  onClose,
  variant = 'sheet',
  title,
  subtitle,
  badge,
  headerRight,
  footer,
  draggable = variant === 'sheet',
  maxHeightPct = '88%',
  hideClose = false,
  children,
}: AppDialogProps) {
  const { palette, isDark, preferences } = usePreferences();
  const insets = useSafeAreaInsets();
  const [backdrop] = useState(() => new Animated.Value(0));
  const [translateY] = useState(() => new Animated.Value(SCREEN_HEIGHT * 0.45));
  const [scale] = useState(() => new Animated.Value(0.94));

  const isSheet = variant === 'sheet';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const closeBg = isDark ? '#251C36' : '#F2ECFA';

  const animateClose = useCallback(
    (fromDrag = false) => {
      if (fromDrag) triggerHaptic('light');
      if (preferences.reduceMotion) {
        onClose();
        return;
      }
      const exitAnim = isSheet
        ? Animated.parallel([
            Animated.timing(backdrop, { toValue: 0, duration: fromDrag ? 170 : 190, useNativeDriver: true }),
            Animated.timing(translateY, { toValue: SCREEN_HEIGHT * 0.65, duration: fromDrag ? 180 : 200, useNativeDriver: true }),
          ])
        : Animated.parallel([
            Animated.timing(backdrop, { toValue: 0, duration: 150, useNativeDriver: true }),
            Animated.timing(scale, { toValue: 0.94, duration: 150, useNativeDriver: true }),
          ]);
      exitAnim.start(() => onClose());
    },
    [backdrop, isSheet, onClose, preferences.reduceMotion, scale, translateY],
  );

  useEffect(() => {
    if (!visible) return;
    if (preferences.reduceMotion) {
      backdrop.setValue(1);
      translateY.setValue(0);
      scale.setValue(1);
      return;
    }
    backdrop.setValue(0);
    if (isSheet) {
      translateY.setValue(SCREEN_HEIGHT * 0.35);
      Animated.parallel([
        Animated.timing(backdrop, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, damping: 26, stiffness: 280, mass: 0.85, useNativeDriver: true }),
      ]).start();
    } else {
      scale.setValue(0.94);
      Animated.parallel([
        Animated.timing(backdrop, { toValue: 1, duration: 180, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, damping: 24, stiffness: 320, mass: 0.75, useNativeDriver: true }),
      ]).start();
    }
  }, [backdrop, isSheet, preferences.reduceMotion, scale, translateY, visible]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponderCapture: (_, g) =>
          draggable && isSheet && Math.abs(g.dy) > 4 && Math.abs(g.dy) > Math.abs(g.dx),
        onMoveShouldSetPanResponder: (_, g) =>
          draggable && isSheet && Math.abs(g.dy) > 4 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderGrant: () => translateY.stopAnimation(),
        onPanResponderMove: (_, g) => {
          const next = g.dy < 0 ? g.dy * 0.16 : g.dy;
          translateY.setValue(next);
          const progress = Math.max(0.15, 1 - Math.max(0, g.dy) / (SCREEN_HEIGHT * 0.55));
          backdrop.setValue(progress);
        },
        onPanResponderRelease: (_, g) => {
          if (g.dy > DISMISS_DRAG_Y || g.vy > DISMISS_VELOCITY) {
            animateClose(true);
            return;
          }
          Animated.parallel([
            Animated.timing(backdrop, { toValue: 1, duration: 180, useNativeDriver: true }),
            Animated.spring(translateY, { toValue: 0, damping: 24, stiffness: 290, mass: 0.82, useNativeDriver: true }),
          ]).start();
        },
        onPanResponderTerminate: () => {
          Animated.parallel([
            Animated.timing(backdrop, { toValue: 1, duration: 160, useNativeDriver: true }),
            Animated.spring(translateY, { toValue: 0, damping: 24, stiffness: 290, mass: 0.82, useNativeDriver: true }),
          ]).start();
        },
      }),
    [animateClose, backdrop, draggable, isSheet, translateY],
  );

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent statusBarTranslucent animationType="none" onRequestClose={() => animateClose(false)}>
      <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Animated.View style={[styles.backdrop, { opacity: backdrop }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => animateClose(false)} accessibilityLabel="Close dialog" />
        </Animated.View>

        <View style={isSheet ? styles.sheetAnchor : styles.dialogAnchor} pointerEvents="box-none">
          <Animated.View
            style={[
              isSheet ? styles.sheetCard : styles.dialogCard,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
                maxHeight: maxHeightPct,
                paddingBottom: isSheet ? Math.max(insets.bottom, 12) : 0,
              },
              isSheet
                ? { transform: [{ translateY }] }
                : { opacity: backdrop, transform: [{ scale }] },
            ]}
          >
            {isSheet && draggable ? (
              <View collapsable={false} style={styles.dragZone} {...panResponder.panHandlers}>
                <View style={[styles.handle, { backgroundColor: palette.border }]} />
                {title || badge || headerRight || !hideClose ? (
                  <View style={styles.headerRow}>
                    {badge}
                    <View style={styles.headerCopy}>
                      {title ? (
                        <Text style={[styles.title, { color: palette.text, fontSize: size(18) }]} numberOfLines={1}>
                          {title}
                        </Text>
                      ) : null}
                      {subtitle ? (
                        <Text style={[styles.subtitle, { color: palette.muted, fontSize: size(12) }]} numberOfLines={2}>
                          {subtitle}
                        </Text>
                      ) : null}
                    </View>
                    {headerRight}
                    {!hideClose ? (
                      <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={6}
                        onPress={() => animateClose(false)}
                        style={({ pressed }) => [styles.closeBtn, { backgroundColor: closeBg }, pressed && styles.pressed]}>
                        <X size={16} color={palette.text} strokeWidth={2.3} />
                      </Pressable>
                    ) : null}
                  </View>
                ) : null}
              </View>
            ) : title || badge || headerRight || !hideClose ? (
              <View style={styles.headerRow}>
                {badge}
                <View style={styles.headerCopy}>
                  {title ? (
                    <Text style={[styles.title, { color: palette.text, fontSize: size(17) }]} numberOfLines={2}>
                      {title}
                    </Text>
                  ) : null}
                  {subtitle ? (
                    <Text style={[styles.subtitle, { color: palette.muted, fontSize: size(12) }]} numberOfLines={2}>
                      {subtitle}
                    </Text>
                  ) : null}
                </View>
                {headerRight}
                {!hideClose ? (
                  <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={6}
                    onPress={() => animateClose(false)}
                    style={({ pressed }) => [styles.closeBtn, { backgroundColor: closeBg }, pressed && styles.pressed]}>
                    <X size={16} color={palette.text} strokeWidth={2.3} />
                  </Pressable>
                ) : null}
              </View>
            ) : null}

            {children}

            {footer ? (
              <View style={[styles.footer, { borderTopColor: palette.border }]}>{footer}</View>
            ) : null}
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(13, 8, 24, 0.56)' },
  sheetAnchor: { flex: 1, justifyContent: 'flex-end' },
  dialogAnchor: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  sheetCard: {
    width: '100%', maxWidth: 540, alignSelf: 'center',
    borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: StyleSheet.hairlineWidth, borderBottomWidth: 0,
    overflow: 'hidden',
  },
  dialogCard: {
    width: '100%', maxWidth: 420, borderRadius: 24, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden',
  },
  dragZone: { paddingTop: 10 },
  handle: { alignSelf: 'center', width: 40, height: 4.5, borderRadius: 3, marginBottom: 6 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 12 },
  headerCopy: { flex: 1, gap: 2 },
  title: { fontWeight: '800', letterSpacing: -0.3 },
  subtitle: { fontWeight: '500', lineHeight: 17 },
  closeBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', gap: 10, paddingHorizontal: 18, paddingTop: 12, paddingBottom: 14, borderTopWidth: StyleSheet.hairlineWidth },
  pressed: { opacity: 0.72 },
});
