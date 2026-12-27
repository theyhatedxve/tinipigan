import { useCallback, useState } from 'react';
import { router } from 'expo-router';
import { ArrowLeft, History, Plus, Tag } from 'lucide-react-native';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FinanceToolsActivityPanel } from '../components/finance/FinanceToolsActivityPanel';
import { FinanceToolsCategoriesPanel } from '../components/finance/FinanceToolsCategoriesPanel';
import { FinanceToolsPlanningSection } from '../components/finance/FinanceToolsPlanningSection';
import { NewCategorySheet } from '../components/finance/NewCategorySheet';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { useFinance } from '../logic/finance/useFinance';
import { getFinanceToolsHubStyles } from '../styles/financeTools.styles';

type WorkspaceTab = 'categories' | 'activity';

export function FinanceToolsScreen() {
  const { status } = useAuth();
  if (status !== 'unlocked') return null;
  return <UnlockedFinanceToolsScreen />;
}

function UnlockedFinanceToolsScreen() {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getFinanceToolsHubStyles(
    palette,
    isDark,
    preferences.largeText
  );
  const finance = useFinance('overview');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('categories');
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await finance.refresh();
    } finally {
      setRefreshing(false);
    }
  }, [finance]);

  const tabs: {
    id: WorkspaceTab;
    label: string;
    count: number;
    Icon: typeof Tag;
  }[] = [
    {
      id: 'categories',
      label: 'Categories',
      count: finance.categories.length,
      Icon: Tag,
    },
    {
      id: 'activity',
      label: 'Activity',
      count: finance.activity.length,
      Icon: History,
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to Budget"
          onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace('/finance');
          }}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={20} color={palette.text} />
        </Pressable>

        <View style={styles.headerTitleWrap}>
          <Text accessibilityRole="header" style={styles.title}>
            Finance Tools
          </Text>
          <Text style={styles.subtitle}>
            Reports, bills, calculator, categories & ledger
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New category"
          onPress={() => setCatModalOpen(true)}
          style={({ pressed }) => [
            styles.headerQuickAdd,
            pressed && styles.pressed,
          ]}
        >
          <Plus size={20} color={palette.primary} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void handleRefresh()}
            tintColor={palette.primary}
            colors={[palette.primary]}
          />
        }
      >
        {finance.loadError ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorCardText}>{finance.loadError}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={finance.retry}
              style={({ pressed }) => [
                styles.retryBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.retryBtnText}>Retry</Text>
            </Pressable>
          </View>
        ) : null}

        {finance.error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{finance.error}</Text>
          </View>
        ) : null}

        <FinanceToolsPlanningSection
          styles={styles}
          palette={palette}
          isDark={isDark}
          summary={finance.summary}
        />

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.eyebrow}>Ledger & setup</Text>
            <Text style={styles.eyebrowMeta}>
              {activeTab === 'categories'
                ? 'Tap a category to edit'
                : 'Recent posted entries'}
            </Text>
          </View>

          <View style={styles.segmentBar} accessibilityRole="tablist">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              const Icon = tab.Icon;
              return (
                <Pressable
                  key={tab.id}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  onPress={() => setActiveTab(tab.id)}
                  style={[
                    styles.segmentTab,
                    active && styles.segmentTabActive,
                  ]}
                >
                  <Icon
                    size={15}
                    color={active ? palette.primary : palette.muted}
                  />
                  <Text
                    style={[
                      styles.segmentLabel,
                      active && styles.segmentLabelActive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                  <View
                    style={[
                      styles.segmentCountPill,
                      active && styles.segmentCountPillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentCountText,
                        active && styles.segmentCountTextActive,
                      ]}
                    >
                      {tab.count}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {activeTab === 'categories' ? (
            <FinanceToolsCategoriesPanel
              styles={styles}
              palette={palette}
              isDark={isDark}
              categories={finance.categories}
              onAddCategory={() => setCatModalOpen(true)}
            />
          ) : (
            <FinanceToolsActivityPanel
              styles={styles}
              palette={palette}
              isDark={isDark}
              activity={finance.activity}
              busy={finance.busy}
              hasMore={finance.hasMore}
              onLoadMore={finance.loadMore}
              onReverse={(id) => {
                void finance.reverse(id);
              }}
            />
          )}
        </View>
      </ScrollView>

      <NewCategorySheet
        visible={catModalOpen}
        styles={styles}
        palette={palette}
        isDark={isDark}
        onClose={() => setCatModalOpen(false)}
        onSaved={finance.retry}
      />
    </SafeAreaView>
  );
}
