import { router } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { useFavorites } from '../logic/favorites/useFavorites';
import { getVaultStyles } from '../styles/vault.styles';

export function FavoritesScreen() {
  const { status } = useAuth();
  return status === 'unlocked' ? <UnlockedFavoritesScreen /> : null;
}

function UnlockedFavoritesScreen() {
  const fav = useFavorites();
  const { palette, preferences } = usePreferences();
  const styles = getVaultStyles(palette, preferences.largeText);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          onPress={goBack}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        >
          <Text style={styles.actionLabel}>Back</Text>
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>
          Favorites
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.muted}>
          Quick access to pinned items across modules. Unfavoriting keeps the original record intact.
        </Text>

        {fav.busy ? (
          <ActivityIndicator
            accessibilityLabel="Loading favorites"
            color={palette.primary}
          />
        ) : null}

        {fav.error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {fav.error}
          </Text>
        ) : null}

        {fav.items.length === 0 ? (
          <Text style={styles.muted}>No favorites pinned yet.</Text>
        ) : (
          <View style={styles.group}>
            {fav.items.map((item, index) => (
              <View
                key={item.id}
                style={[styles.row, index > 0 && styles.dividedRow]}
              >
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push(item.route)}
                  style={({ pressed }) => [pressed && styles.pressed]}
                >
                  <Text style={styles.rowTitle}>{item.label}</Text>
                  <Text style={styles.muted}>{item.subtitle}</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  disabled={fav.busy}
                  onPress={() => {
                    void fav.removeFavorite(item.targetType, item.targetId);
                  }}
                  style={({ pressed }) => [
                    styles.action,
                    pressed && styles.pressed,
                    fav.busy && styles.disabled,
                  ]}
                >
                  <Text style={styles.actionLabel}>Unfavorite</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
