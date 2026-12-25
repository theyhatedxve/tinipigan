import { useEffect, useState } from 'react';
import { SidebarProfileCard } from './SidebarProfileCard';
import { SpacesSearch } from './SpacesSearch';
import { router, type Href } from 'expo-router';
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
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Clock,
  Lock,
  Settings,
} from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import type { DashboardCounts } from '../logic/dashboard/dashboardCounts';
import { scaleFontSize } from '../styles/theme';
import { AppIcon, type AppIconName } from './AppIcon';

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
  const { palette, isDark, preferences } = usePreferences();
  const { width } = useWindowDimensions();
  const drawerWidth = Math.min(Math.round(width * 0.82), 320);
  const softBg = isDark ? '#1A1328' : '#F4F0FA';
  const activeBg = isDark ? '#2A1D42' : '#EFE7FC';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);

  const [query, setQuery] = useState<string | null>(null);
  const [rendered, setRendered] = useState(visible);
  const [progress] = useState(() => new Animated.Value(visible ? 1 : 0));

  if (visible && !rendered) {
    setRendered(true);
  }

  function handleModalShow() {
    setQuery(null);
    if (preferences.reduceMotion) {
      progress.setValue(1);
      return;
    }
    progress.setValue(0);
    requestAnimationFrame(() => {
      Animated.spring(progress, {
        toValue: 1,
        damping: 26,
        stiffness: 270,
        mass: 0.85,
        useNativeDriver: true,
      }).start();
    });
  }

  useEffect(() => {
    if (visible || !rendered) return;
    Animated.timing(progress, {
      toValue: 0,
      duration: preferences.reduceMotion ? 0 : 210,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setRendered(false);
    });
  }, [preferences.reduceMotion, progress, rendered, visible]);

  const drawerSlide = {
    width: drawerWidth,
    transform: [
      { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [-drawerWidth, 0] }) },
    ],
  };
  const spaceItems: SidebarItem[] = [
    { key: 'dashboard', label: 'Dashboard', icon: 'layout-grid', route: '/(tabs)', active: true },
    { key: 'vault', label: 'Vault', icon: 'key-round', route: '/vault', count: counts.vaultItems },
    { key: 'notes', label: 'Notes', icon: 'notes', route: '/(tabs)/notes', count: counts.savedNotes },
    { key: 'tasks', label: 'Tasks', icon: 'tasks', route: '/(tabs)/tasks', count: counts.openTasks },
    { key: 'calendar', label: 'Calendar', icon: 'calendar', route: '/(tabs)/calendar', count: counts.upcomingEvents },
    { key: 'budget', label: 'Budget', icon: 'trending-up', route: '/finance' },
    { key: 'medicine', label: 'Medicine', icon: 'medicine', route: '/medicine', count: counts.activeMedications },
  ];

  const matches = spaceItems.filter(item =>
    item.label.toLowerCase().includes(query?.trim().toLowerCase() ?? '')
  );

  const toolItems: SidebarItem[] = [
    { key: 'folders', label: 'Folders', icon: 'folders', route: '/(tabs)/folders', count: counts.totalFolders },
    { key: 'favorites', label: 'Favorites', icon: 'favorites', route: '/favorites', count: counts.favoriteCount },
    { key: 'password-generator', label: 'Password Generator', icon: 'wand', route: '/password-generator' },
  ];

  function handleNavigate(route: Href, isActive?: boolean) {
    onClose();
    if (!isActive) router.navigate(route);
  }

  function renderItem(item: SidebarItem) {
    const isActive = Boolean(item.active);
    return (
      <Pressable
        key={item.key}
        accessibilityRole="button"
        onPress={() => handleNavigate(item.route, isActive)}
        style={({ pressed }) => [
          styles.navItem,
          isActive && { backgroundColor: activeBg },
          pressed && styles.pressed,
        ]}
      >
        <View
          style={[
            styles.iconBox,
            { backgroundColor: isActive ? '#2B0D4F' : softBg },
          ]}
        >
          <AppIcon
            name={item.icon}
            size={16}
            color={isActive ? '#FFFFFF' : palette.primary}
          />
        </View>
        <Text
          style={[
            styles.navLabel,
            { color: isActive ? palette.primary : palette.text, fontSize: size(14) },
            isActive && styles.navLabelActive,
          ]}
          numberOfLines={1}
        >
          {item.label}
        </Text>
        {item.count !== undefined && item.count > 0 ? (
          <Text
            style={[
              styles.countText,
              { color: isActive ? palette.primary : palette.muted, fontSize: size(12) },
            ]}
          >
            {item.count}
          </Text>
        ) : null}
      </Pressable>
    );
  }

  return (
    <Modal
      onShow={handleModalShow}
      visible={rendered}
      transparent
      hardwareAccelerated
      statusBarTranslucent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Animated.View style={[styles.backdropDim, { opacity: progress }]} pointerEvents="none" />
        <Animated.View
          renderToHardwareTextureAndroid
          shouldRasterizeIOS
          style={[styles.drawerWrap, drawerSlide]}
        >
          <SafeAreaView
            style={[
              styles.drawer,
              { backgroundColor: palette.surface, borderRightColor: palette.border },
            ]}
            edges={['top', 'bottom', 'left']}
          >
          <SidebarProfileCard
            onClose={onClose}
            onOpenSettings={() => { onClose(); onOpenSettings(); }}
          />

          {/* Grouped Navigation */}
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
            <View style={styles.section}>
              <SpacesSearch query={query} onChange={setQuery} />
              {matches.map(renderItem)}
              {!matches.length && <Text style={{ color: palette.muted }}>No matching spaces</Text>}
            </View>

            <View style={[styles.sectionDivider, { borderTopColor: palette.border }]} />

            <View style={styles.section}>
              <Text style={[styles.eyebrow, { color: palette.muted, fontSize: size(10) }]}>
                TOOLS
              </Text>
              {toolItems.map(renderItem)}
            </View>
          </ScrollView>

          {/* Minimal Utility Footer */}
          <View style={[styles.footer, { borderTopColor: palette.border }]}>
            <View style={styles.footerRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() => handleNavigate('/activity-log')}
                style={({ pressed }) => [styles.utilBtn, { backgroundColor: softBg }, pressed && styles.pressed]}
              >
                <Clock size={15} color={palette.primary} strokeWidth={2.1} />
                <Text style={[styles.utilText, { color: palette.text, fontSize: size(13) }]}>Activity</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => { onClose(); onOpenSettings(); }}
                style={({ pressed }) => [styles.utilBtn, { backgroundColor: softBg }, pressed && styles.pressed]}
              >
                <Settings size={15} color={palette.primary} strokeWidth={2.1} />
                <Text style={[styles.utilText, { color: palette.text, fontSize: size(13) }]}>Settings</Text>
              </Pressable>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => { onClose(); onLockNow(); }}
              style={({ pressed }) => [styles.lockBtn, { backgroundColor: activeBg }, pressed && styles.pressed]}
            >
              <Lock size={15} color={palette.primary} strokeWidth={2.2} />
              <Text style={[styles.lockText, { color: palette.primary, fontSize: size(13) }]}>
                Lock Tinipigan
              </Text>
            </Pressable>
          </View>
          </SafeAreaView>
        </Animated.View>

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

const styles = StyleSheet.create({
  overlay: { flex: 1, flexDirection: 'row' },
  backdropDim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(19, 10, 34, 0.48)' },
  drawerWrap: { height: '100%' },
  drawer: { flex: 1, borderRightWidth: StyleSheet.hairlineWidth },
  backdrop: { flex: 1 },
  scrollBody: { paddingHorizontal: 12, paddingTop: 4, paddingBottom: 16, gap: 12 },
  section: { gap: 2 },
  eyebrow: { fontWeight: '700', letterSpacing: 0.9, paddingHorizontal: 10, paddingBottom: 4 },
  sectionDivider: { borderTopWidth: StyleSheet.hairlineWidth, marginHorizontal: 10 },
  navItem: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 8, paddingVertical: 8, borderRadius: 12 },
  iconBox: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  navLabel: { flex: 1, fontWeight: '600' },
  navLabelActive: { fontWeight: '800' },
  countText: { fontWeight: '700', fontVariant: ['tabular-nums'], paddingRight: 4 },
  footer: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 12, borderTopWidth: StyleSheet.hairlineWidth, gap: 8 },
  footerRow: { flexDirection: 'row', gap: 8 },
  utilBtn: { flex: 1, minHeight: 40, borderRadius: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  utilText: { fontWeight: '700' },
  lockBtn: { minHeight: 42, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  lockText: { fontWeight: '800' },
  pressed: { opacity: 0.72 },
});
