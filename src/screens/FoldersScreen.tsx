import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FolderCard } from '../components/FolderCard';
import { useFolders } from '../logic/folders/useFolders';
import { foldersStyles as styles } from '../styles/folders.styles';
import { colors } from '../styles/theme';

export function FoldersScreen() {
  const {
    folders,
    isLoading,
    errorMessage,
    openNewFolder,
    openFolder,
    handleRequestDelete,
  } = useFolders();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screenContainer}>
        <View style={styles.headerRow}>
          <View style={styles.headerTextGroup}>
            <Text accessibilityRole="header" style={styles.headerTitle}>
              Folders
            </Text>
            <Text style={styles.headerSubtitle}>
              {folders.length === 1
                ? '1 folder'
                : `${folders.length} folders`}{' '}
              · Keep everything organized.
            </Text>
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
            <Text style={styles.primaryActionLabel}>+ New</Text>
          </Pressable>
        </View>

        {errorMessage ? (
          <View style={styles.errorBanner} accessibilityRole="alert">
            <Text style={styles.errorBannerText}>{errorMessage}</Text>
          </View>
        ) : null}

        {isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator color={colors.primary} size="large" />
          </View>
        ) : folders.length === 0 ? (
          <View style={styles.centerState}>
            <Text style={styles.emptyEmoji}>▤</Text>
            <Text style={styles.emptyTitle}>No folders yet</Text>
            <Text style={styles.emptyMessage}>
              Tap "+ New" to organize your notes, tasks, and calendar events.
            </Text>
          </View>
        ) : (
          <FlatList
            data={folders}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <FolderCard
                folder={item}
                onOpen={openFolder}
                onDelete={handleRequestDelete}
              />
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
