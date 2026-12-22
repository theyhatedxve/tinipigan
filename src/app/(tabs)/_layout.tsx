import { useMemo } from 'react';
import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '../../components/AppIcon';
import { usePreferences } from '../../context/PreferencesContext';
import { getTabIcon, TAB_SCREENS } from '../../logic/navigation/tabItems';
import { getTabsStyles } from '../../styles/tabs.styles';

export default function TabsLayout() {
  const { palette, preferences } = usePreferences();
  const insets = useSafeAreaInsets();
  const styles = useMemo(
    () => getTabsStyles(palette, preferences.largeText, insets.bottom),
    [palette, preferences.largeText, insets.bottom]
  );

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <Tabs
        screenOptions={({ route }) => ({
          headerShown: false,
          sceneStyle: { backgroundColor: palette.background },
          tabBarActiveTintColor: palette.primary,
          tabBarInactiveTintColor: palette.muted,
          tabBarStyle: styles.tabBar,
          tabBarItemStyle: styles.tabItem,
          tabBarIconStyle: styles.tabIconWrap,
          tabBarLabelStyle: styles.tabBarLabel,
          tabBarIcon: ({ color, focused }) => (
            <View
              style={[
                styles.tabIconPill,
                focused && styles.tabIconPillFocused,
              ]}
            >
              <AppIcon
                name={getTabIcon(route.name)}
                color={
                  typeof color === 'string'
                    ? color
                    : focused
                      ? palette.primary
                      : palette.muted
                }
                size={preferences.largeText ? 22 : 20}
                strokeWidth={focused ? 2.1 : 1.8}
              />
            </View>
          ),
        })}
      >
        {TAB_SCREENS.map((tab) => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{ title: tab.title }}
          />
        ))}
      </Tabs>
    </View>
  );
}
