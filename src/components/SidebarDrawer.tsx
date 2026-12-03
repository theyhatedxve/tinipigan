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
  const styles = getSidebarStyles(palette, preferences.largeText, isDark);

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
            <View style={styles.topHeader}>
              <View style={styles.brandRow}>
                <View
                  style={[
                    styles.brandIconWrap,
                    {
                      backgroundColor: preferences.avatarColor,
                      overflow: 'hidden',
                    },
                  ]}
                >
                  {preferences.avatarUri ? (
                    <Image
                      source={{ uri: preferences.avatarUri }}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode="cover"
                    />
                  ) : (
                    <Text
                      style={{
                        color: '#FFFFFF',
                        fontSize: 15,
                        fontWeight: '800',
                      }}
                    >
                      {preferences.avatarInitials}
                    </Text>
                  )}
                </View>
                <View>
                  <Text style={styles.brandTitle} numberOfLines={1}>
                    {preferences.displayName}
                  </Text>
                  <Text style={styles.brandSubtitle}>Tinipigan Life OS</Text>
                </View>
              </View>

              <View style={styles.headerActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    isDark ? 'Switch to light theme' : 'Switch to dark theme'
                  }
                  onPress={() => setThemeMode(isDark ? 'light' : 'dark')}
                  style={styles.smallIconBtn}
                >
                  <AppIcon
                    name={isDark ? 'sun' : 'moon'}
                    color={palette.primary}
                    size={18}
                  />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close menu"
                  onPress={onClose}
                  style={styles.smallIconBtn}
                >
                  <AppIcon name="x" color={palette.muted} size={18} />
                </Pressable>
              </View>
            </View>

            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.sectionGroup}>
                <Text style={styles.sectionEyebrow}>MODULES</Text>
                {moduleItems.map((item) => (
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
                      <AppIcon
                        name={item.icon}
                        color={item.active ? palette.primary : palette.muted}
                        size={18}
                      />
                      <Text
                        style={[
                          styles.navLabel,
                          item.active && styles.navLabelActive,
                        ]}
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
                ))}
              </View>

              <View style={styles.sectionGroup}>
                <Text style={styles.sectionEyebrow}>TOOLS</Text>
                {toolItems.map((item) => (
                  <Pressable
                    key={item.key}
                    accessibilityRole="button"
                    onPress={() => handleNavigate(item.route)}
                    style={({ pressed }) => [
                      styles.navItem,
                      pressed && styles.navItemPressed,
                    ]}
                  >
                    <View style={styles.navItemLeft}>
                      <AppIcon
                        name={item.icon}
                        color={palette.muted}
                        size={18}
                      />
                      <Text style={styles.navLabel}>{item.label}</Text>
                    </View>
                    {item.count !== undefined && item.count > 0 ? (
                      <View style={styles.countBadge}>
                        <Text style={styles.countBadgeText}>{item.count}</Text>
                      </View>
                    ) : null}
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>

          <View style={styles.footer}>
            <Pressable
              accessibilityRole="button"
              onPress={() => handleNavigate('/activity-log')}
              style={({ pressed }) => [
                styles.navItem,
                pressed && styles.navItemPressed,
              ]}
            >
              <View style={styles.navItemLeft}>
                <AppIcon name="clock" color={palette.muted} size={18} />
                <Text style={styles.navLabel}>Activity Log</Text>
              </View>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onClose();
                onOpenSettings();
              }}
              style={({ pressed }) => [
                styles.navItem,
                pressed && styles.navItemPressed,
              ]}
            >
              <View style={styles.navItemLeft}>
                <AppIcon name="settings" color={palette.muted} size={18} />
                <Text style={styles.navLabel}>Settings</Text>
              </View>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onClose();
                onLockNow();
              }}
              style={({ pressed }) => [
                styles.navItem,
                pressed && styles.navItemPressed,
              ]}
            >
              <View style={styles.navItemLeft}>
                <AppIcon name="lock" color={palette.muted} size={18} />
                <Text style={styles.navLabel}>Lock</Text>
              </View>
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
