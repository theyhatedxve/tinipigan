import { useState, type ComponentProps } from 'react';
import { Tabs } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import { TAB_SCREENS } from '../logic/navigation/tabItems';
import { triggerHaptic } from '../logic/utils/haptics';
import { getTabsStyles } from '../styles/tabs.styles';
import { AnimatedNavIcon, type NavIconRoute } from './AnimatedNavIcon';

type TabBarProps = Parameters<
  NonNullable<ComponentProps<typeof Tabs>['tabBar']>
>[0];

export function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: TabBarProps) {
  const { palette, isDark, preferences } = usePreferences();
  const [tapCounts, setTapCounts] = useState<Record<string, number>>({});
  const styles = getTabsStyles(
    palette,
    preferences.largeText,
    insets.bottom,
    isDark
  );

  return (
    <View pointerEvents="box-none" style={styles.wrapper}>
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const tabMeta = TAB_SCREENS.find((item) => item.name === route.name);
          const label =
            typeof options.title === 'string'
              ? options.title
              : (tabMeta?.title ?? route.name);
          const isFocused = state.index === index;
          const isHome = route.name === 'index';

          function onPress() {
            triggerHaptic(isHome ? 'medium' : 'selection');
            setTapCounts((prev) => ({
              ...prev,
              [route.name]: (prev[route.name] ?? 0) + 1,
            }));
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          }

          function onLongPress() {
            emitter.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          }

          if (isHome) {
            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                accessibilityState={isFocused ? { selected: true } : {}}
                accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
                onPress={onPress}
                onLongPress={onLongPress}
                style={styles.homeSlot}
              >
                {({ pressed }) => (
                  <>
                    <View style={styles.homeHalo}>
                      <View
                        style={[
                          styles.homeCircle,
                          isFocused && styles.homeCircleFocused,
                          pressed &&
                            !preferences.reduceMotion &&
                            styles.homeCirclePressed,
                        ]}
                      >
                        <AnimatedNavIcon
                          route="index"
                          color={
                            isFocused ? palette.primaryText : palette.primary
                          }
                          size={preferences.largeText ? 26 : 24}
                          strokeWidth={isFocused ? 2.3 : 2}
                          trigger={tapCounts[route.name] ?? 0}
                          reduceMotion={preferences.reduceMotion}
                        />
                      </View>
                    </View>
                    <Text
                      style={[styles.label, isFocused && styles.labelFocused]}
                      numberOfLines={1}
                    >
                      {label}
                    </Text>
                  </>
                )}
              </Pressable>
            );
          }

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              hitSlop={6}
              onPress={onPress}
              onLongPress={onLongPress}
              style={({ pressed }) => [
                styles.tabButton,
                pressed && styles.tabPressed,
              ]}
            >
              {isFocused ? <View style={styles.activeDot} /> : null}
              <AnimatedNavIcon
                route={route.name as NavIconRoute}
                color={isFocused ? palette.primary : palette.muted}
                size={preferences.largeText ? 22 : 20}
                strokeWidth={isFocused ? 2.2 : 1.75}
                trigger={tapCounts[route.name] ?? 0}
                reduceMotion={preferences.reduceMotion}
              />
              <Text
                style={[styles.label, isFocused && styles.labelFocused]}
                numberOfLines={1}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
