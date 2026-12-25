import { Stack } from 'expo-router';

import { usePreferences } from '../../context/PreferencesContext';

export default function AuthLayout() {
  const { palette, preferences } = usePreferences();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: preferences.reduceMotion ? 'none' : 'fade',
        animationDuration: 240,
        contentStyle: { backgroundColor: palette.background },
      }}
    />
  );
}
