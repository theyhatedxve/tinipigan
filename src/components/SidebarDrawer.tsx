import { useMemo } from 'react';
import { router, type Href } from 'expo-router';
import { Image, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon, type AppIconName } from './AppIcon';
import { usePreferences } from '../context/PreferencesContext';
import type { DashboardCounts } from '../logic/dashboard/dashboardCounts';
import { getSidebarStyles } from '../styles/sidebar.styles';

type SidebarItem = {
  key: string;
  label: string;
  icon: AppIconName;
  route: Href;
  count?: number;
  active?: boolean;
};

export type SidebarDrawerProps = {
  visible: boolean;
  counts: DashboardCounts;
  onClose: () => void;
  onOpenSettings: () => void;
  onLockNow: () => void;
};

export function SidebarDrawer({
  visible,
  counts,
  onClose,
  onOpenSettings,
  onLockNow,
}: SidebarDrawerProps) {
  const { palette, isDark, preferences, setThemeMode } = usePreferences();
  const styles = useMemo(
    () => getSidebarStyles(palette, preferences.largeText, isDark),
    [palette, preferences.largeText, isDark]
  );

  const moduleItems: SidebarItem[] = [
    {
      key: 'dashboard',
      label: 'Dashboard',
      icon: 'layout-grid',
      route: '/(tabs)',
      active: true,
    },
    {
      key: 'vault',
      label: 'Vault',
      icon: 'key-round',
      route: '/vault',
      count: counts.vaultItems,
    },
    {
      key: 'notes',
      label: 'Notes',
      icon: 'notes',
      route: '/(tabs)/notes',
      count: counts.savedNotes,
    },
    {
      key: 'tasks',
      label: 'Tasks',
      icon: 'tasks',
      route: '/(tabs)/tasks',
      count: counts.openTasks,
    },
    {
      key: 'calendar',
      label: 'Calendar',
      icon: 'calendar',
      route: '/(tabs)/calendar',
      count: counts.upcomingEvents,
    },
    {
      key: 'budget',
      label: 'Budget',
      icon: 'trending-up',
      route: '/finance',
    },
    {
      key: 'medicine',
      label: 'Medicine',
      icon: 'medicine',
      route: '/medicine',
      count: counts.activeMedications,
    },
  ];

  const toolItems: SidebarItem[] = [
    {
      key: 'folders',
      label: 'Folders',
      icon: 'folders',
      route: '/(tabs)/folders',
      count: counts.totalFolders,
    },
    {
      key: 'favorites',
      label: 'Favorites',
      icon: 'favorites',
      route: '/favorites',
      count: counts.favoriteCount,
    },
    {
      key: 'password-generator',
      label: 'Generate Password',
      icon: 'wand',
      route: '/password-generator',
    },
  ];

  function handleNavigate(route: Href, isActive?: boolean) {
    onClose();
    if (!isActive) {
      router.navigate(route);
    }
  }

  function renderNavItem(item: SidebarItem) {
    return (
      <Pressable
        key={item.key}
        accessibilityRole="button"
        onPress={() => handleNavigate(item.route, item.active)}
        style={({ pressed }) => [
          styles.navItem,
          item.active && styles.navItemActive,
          pressed && styles.navItemPressed,
        ]}
      >
        <View style={styles.navItemLeft}>
          <View
            style={[
              styles.navIconTile,
              item.active && styles.navIconTileActive,
            ]}
          >
            <AppIcon
              name={item.icon}
              color={item.active ? '#FFFFFF' : palette.primary}
              size={17}
            />
          </View>
          <Text
            style={[styles.navLabel, item.active && styles.navLabelActive]}
            numberOfLines={1}
          >
            {item.label}
          </Text>
        </View>
        {item.count !== undefined && item.count > 0 ? (
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{item.count}</Text>
          </View>
        ) : null}
      </Pressable>
    );
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <SafeAreaView style={styles.drawer} edges={['top', 'bottom', 'left']}>
          <View style={{ flex: 1 }}>
            {/* Deep Purple Brand Profile Hero */}
            <View style={styles.heroCard}>
              <View style={styles.heroGlow} />

              <View style={styles.heroTopRow}>
                <View style={styles.brandPill}>
                  <AppIcon name="shield-check" size={11} color="#D8B4FE" />
                  <Text style={styles.brandPillText}>TINIPIGAN</Text>
                </View>

                <View style={styles.headerActions}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      isDark ? 'Switch to light theme' : 'Switch to dark theme'
                    }
                    onPress={() => setThemeMode(isDark ? 'light' : 'dark')}
                    style={styles.heroIconBtn}
                  >
                    <AppIcon
                      name={isDark ? 'sun' : 'moon'}
                      color="#FFFFFF"
                      size={16}
                    />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close menu"
                    onPress={onClose}
                    style={styles.heroIconBtn}
                  >
                    <AppIcon name="x" color="#FFFFFF" size={16} />
                  </Pressable>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open account settings"
                onPress={() => {
                  onClose();
                  onOpenSettings();
                }}
                style={({ pressed }) => [
                  styles.profileRow,
                  pressed && styles.navItemPressed,
                ]}
              >
                <View
                  style={[
                    styles.avatarCircle,
                    { backgroundColor: preferences.avatarColor },
                  ]}
                >
                  {preferences.avatarUri ? (
                    <Image
                      source={{ uri: preferences.avatarUri }}
                      style={styles.avatarImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <Text style={styles.avatarInitials}>
                      {preferences.avatarInitials}
                    </Text>
                  )}
                </View>
                <View style={styles.profileTextCol}>
                  <Text style={styles.profileName} numberOfLines={1}>
                    {preferences.displayName}
                  </Text>
                  <Text style={styles.profileMeta} numberOfLines={1}>
                    Personal Life OS · Encrypted
                  </Text>
                </View>
                <AppIcon name="chevron-right" size={16} color="#D5C6F0" />
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.sectionGroup}>
                <Text style={styles.sectionEyebrow}>MODULES</Text>
                {moduleItems.map(renderNavItem)}
              </View>

              <View style={styles.sectionGroup}>
                <Text style={styles.sectionEyebrow}>TOOLS</Text>
                {toolItems.map(renderNavItem)}
              </View>
            </ScrollView>
          </View>

          {/* Compact Utility + Lock Footer */}
          <View style={styles.footer}>
            <View style={styles.footerGrid}>
              <Pressable
                accessibilityRole="button"
                onPress={() => handleNavigate('/activity-log')}
                style={({ pressed }) => [
                  styles.footerUtilityBtn,
                  pressed && styles.navItemPressed,
                ]}
              >
                <AppIcon name="clock" color={palette.primary} size={16} />
                <Text style={styles.footerUtilityText}>Activity</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  onClose();
                  onOpenSettings();
                }}
                style={({ pressed }) => [
                  styles.footerUtilityBtn,
                  pressed && styles.navItemPressed,
                ]}
              >
                <AppIcon name="settings" color={palette.primary} size={16} />
                <Text style={styles.footerUtilityText}>Settings</Text>
              </Pressable>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onClose();
                onLockNow();
              }}
              style={({ pressed }) => [
                styles.lockBtn,
                pressed && styles.navItemPressed,
              ]}
            >
              <AppIcon name="lock" color={palette.primary} size={16} />
              <Text style={styles.lockBtnText}>Lock Tinipigan</Text>
            </Pressable>
          </View>
        </SafeAreaView>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close sidebar"
          onPress={onClose}
          style={styles.backdrop}
        />
      </View>
    </Modal>
  );
}
