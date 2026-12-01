import { Tabs } from 'expo-router';
import { Text } from 'react-native';

import { getTabIcon, TAB_SCREENS } from '../../logic/navigation/tabItems';
import { tabsStyles as styles } from '../../styles/tabs.styles';
import { colors } from '../../styles/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIcon: ({ color }) => (
          <Text style={[styles.tabIcon, { color }]}>
            {getTabIcon(route.name)}
          </Text>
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
