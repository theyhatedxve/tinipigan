
import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { colors } from '../../shared/design/theme';

const icons: Record<string, string> = {
  index: '⌂',
  tasks: '✓',
  notes: '✎',
  calendar: '▦',
  folders: '▤',
};

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 66,
          paddingTop: 6,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        tabBarIcon: ({ color }) => (
          <Text
            style={{
              fontSize: 23,
              fontWeight: '700',
              color,
            }}
          >
            {icons[route.name] ?? '•'}
          </Text>
        ),
      })}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="tasks" options={{ title: 'Tasks' }} />
      <Tabs.Screen name="notes" options={{ title: 'Notes' }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendar' }} />
      <Tabs.Screen name="folders" options={{ title: 'Folders' }} />
    </Tabs>
  );
}
