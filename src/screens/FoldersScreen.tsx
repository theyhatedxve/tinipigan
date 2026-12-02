import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon, type AppIconName } from '../components/AppIcon';
import { FolderCard } from '../components/FolderCard';
import { usePreferences } from '../context/PreferencesContext';
import {
  getRecordTypeLabel,
  type OrganizableRecordType,
} from '../logic/folders/folderLogic';
import { useFolders } from '../logic/folders/useFolders';
import { getFoldersStyles } from '../styles/folders.styles';

function getTopLevelIcon(type: OrganizableRecordType): AppIconName {
  if (type === 'note') return 'notes';
  if (type === 'task') return 'tasks';
  return 'calendar';
}

export function FoldersScreen() {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getFoldersStyles(palette, isDark, preferences.largeText);

  const {
    folders,
    topLevelItems,
    isLoading,
    errorMessage,
    openNewFolder,
    openFolder,
    openTopLevelItem,
  } = useFolders();

  const folderCountLabel =
    folders.length === 1 ? '1 folder' : `${folders.length} folders`;
  const isCompletelyEmpty = folders.length === 0 && topLevelItems.length === 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screenContainer}>
        <View style={styles.headerRow}>
          <View style={styles.headerTextGroup}>
            <Text accessibilityRole="header" style={styles.headerTitle}>
              Folders
            </Text>
            <Text style={styles.headerSubtitle}>{folderCountLabel}</Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create new folder"
            onPress={openNewFolder}
            style={({ pressed }) => [
              styles.primaryAction,
              pressed && styles.primaryActionPressed,
            ]}
          >
            <Text style={styles.primaryActionLabel}>+ New folder</Text>
          </Pressable>
        </View>

        {errorMessage ? (
          <View style={styles.errorBanner} accessibilityRole="alert">
            <Text style={styles.errorBannerText}>{errorMessage}</Text>
          </View>
        ) : null}

        {isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator color={palette.primary} size="large" />
          </View>
        ) : isCompletelyEmpty ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconTile}>
              <AppIcon name="folders" color={palette.primary} size={24} />
            </View>
            <Text style={styles.emptyTitle}>No folders yet</Text>
            <Text style={styles.emptyMessage}>
              Create a folder to organize your notes, tasks, and events.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={openNewFolder}
              style={({ pressed }) => [
                styles.emptyCtaButton,
                pressed && styles.primaryActionPressed,
              ]}
            >
              <Text style={styles.primaryActionLabel}>Create folder</Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {folders.length > 0 ? (
              <View style={styles.sectionBlock}>
                <Text accessibilityRole="header" style={styles.sectionHeading}>
                  Your folders
                </Text>
                {folders.map((folder) => (
                  <FolderCard
                    key={folder.id}
                    folder={folder}
                    onOpen={openFolder}
                  />
                ))}
              </View>
            ) : null}

            {topLevelItems.length > 0 ? (
              <View style={styles.sectionBlock}>
                <Text accessibilityRole="header" style={styles.sectionHeading}>
                  At the top level
                </Text>
                {topLevelItems.map((item) => {
                  const typeLabel = getRecordTypeLabel(item.targetType);
                  return (
                    <Pressable
                      key={`${item.targetType}:${item.targetId}`}
                      accessibilityRole="button"
                      accessibilityLabel={`Open ${typeLabel} ${item.title}`}
                      onPress={() => openTopLevelItem(item)}
                      style={({ pressed }) => [
                        styles.card,
                        pressed && styles.cardPressed,
                      ]}
                    >
                      <View style={styles.folderIconBox}>
                        <AppIcon
                          name={getTopLevelIcon(item.targetType)}
                          color={palette.primary}
                          size={20}
                        />
                      </View>

                      <View style={styles.cardTextWrap}>
                        <Text style={styles.cardTitle} numberOfLines={1}>
                          {item.title}
                        </Text>
                        <Text style={styles.cardMetaText} numberOfLines={1}>
                          {typeLabel}
                        </Text>
                      </View>

                      <AppIcon
                        name="chevron-right"
                        color={palette.muted}
                        size={18}
                      />
                    </Pressable>
                  );
                })}
              </View>
            ) : null}
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}
