import { Tabs } from 'expo-router';
import { Text, View } from 'react-native';

import { usePreferences } from '../../context/PreferencesContext';
import { getTabIcon, TAB_SCREENS } from '../../logic/navigation/tabItems';
import { getTabsStyles } from '../../styles/tabs.styles';

export default function TabsLayout() {
  const { palette, preferences } = usePreferences();
  const styles = getTabsStyles(palette, preferences.largeText);

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        sceneStyle: { backgroundColor: palette.background },
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.muted,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIcon: ({ color, focused }) => (
          <View
            style={[
              styles.tabIconPill,
              focused && styles.tabIconPillFocused,
            ]}
          >
            <Text style={[styles.tabIcon, { color }]}>
              {getTabIcon(route.name)}
            </Text>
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
  );
}
