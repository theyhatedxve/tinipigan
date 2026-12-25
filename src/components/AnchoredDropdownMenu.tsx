import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Check } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import { triggerHaptic } from '../logic/utils/haptics';
import { scaleFontSize } from '../styles/theme';

export type DropdownAnchor = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type Props = {
  visible: boolean;
  anchor: DropdownAnchor | null;
  options: readonly string[];
  selected: string;
  onSelect: (value: string) => void;
  onClose: () => void;
};

const MAX_MENU_HEIGHT = 224;
const EDGE_MARGIN = 14;

/**
 * Scrollable floating dropdown pop-up anchored directly to the tapped trigger.
 * Automatically flips above the trigger if there isn't enough room below.
 */
export function AnchoredDropdownMenu({
  visible,
  anchor,
  options,
  selected,
  onSelect,
  onClose,
}: Props) {
  const { palette, isDark, preferences } = usePreferences();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const [pop] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!visible) return;
    if (preferences.reduceMotion) {
      pop.setValue(1);
      return;
    }
    pop.setValue(0);
    Animated.timing(pop, {
      toValue: 1,
      duration: 160,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [pop, preferences.reduceMotion, visible]);

  if (!visible || !anchor) return null;

  const menuW = Math.min(Math.max(anchor.width, 188), screenW - EDGE_MARGIN * 2);
  const left = Math.max(EDGE_MARGIN, Math.min(anchor.x, screenW - menuW - EDGE_MARGIN));
  const estHeight = Math.min(MAX_MENU_HEIGHT, options.length * 42 + 12);
  const spaceBelow = screenH - (anchor.y + anchor.height) - EDGE_MARGIN;
  const openAbove = spaceBelow < estHeight && anchor.y > estHeight + EDGE_MARGIN;
  const top = openAbove
    ? Math.max(EDGE_MARGIN, anchor.y - estHeight - 6)
    : anchor.y + anchor.height + 6;

  const animStyle = {
    opacity: pop,
    transform: [
      { translateY: pop.interpolate({ inputRange: [0, 1], outputRange: [openAbove ? 6 : -6, 0] }) },
      { scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) },
    ],
  };

  return (
    <Modal visible transparent statusBarTranslucent animationType="none" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable accessibilityLabel="Close menu" style={StyleSheet.absoluteFill} onPress={onClose} />
        <Animated.View
          style={[
            styles.menu,
            {
              top,
              left,
              width: menuW,
              maxHeight: MAX_MENU_HEIGHT,
              backgroundColor: palette.surface,
              borderColor: palette.border,
              shadowColor: isDark ? '#000000' : '#241042',
            },
            animStyle,
          ]}
        >
          <ScrollView showsVerticalScrollIndicator nestedScrollEnabled contentContainerStyle={styles.list}>
            {options.map((opt) => {
              const active = opt === selected;
              return (
                <Pressable
                  key={opt}
                  accessibilityRole="menuitem"
                  accessibilityState={{ selected: active }}
                  onPress={() => {
                    triggerHaptic('selection');
                    onSelect(opt);
                    onClose();
                  }}
                  style={({ pressed }) => [
                    styles.item,
                    active && { backgroundColor: palette.primaryLight },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.itemText,
                      { color: active ? palette.primary : palette.text, fontSize: size(13) },
                      active && styles.itemTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {opt}
                  </Text>
                  {active ? <Check size={15} color={palette.primary} strokeWidth={2.6} /> : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1 },
  menu: {
    position: 'absolute',
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    elevation: 18,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
  },
  list: { padding: 6, gap: 2 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    minHeight: 40,
    borderRadius: 11,
  },
  itemText: { fontWeight: '600', flex: 1 },
  itemTextActive: { fontWeight: '800' },
  pressed: { opacity: 0.72 },
});
