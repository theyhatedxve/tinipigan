import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../components/AppButton';
import {
  getRecordTypeLabel,
  type OrganizableRecordType,
} from '../logic/folders/folderLogic';
import { useFolderDetail } from '../logic/folders/useFolderDetail';
import { foldersStyles as styles } from '../styles/folders.styles';
import { colors } from '../styles/theme';

export type FolderDetailScreenProps = {
  folderId?: string;
};

const PICKER_FILTERS: { key: 'all' | OrganizableRecordType; label: string }[] =
  [
    { key: 'all', label: 'All' },
    { key: 'note', label: 'Notes' },
    { key: 'task', label: 'Tasks' },
    { key: 'calendar_event', label: 'Events' },
  ];

export function FolderDetailScreen({ folderId }: FolderDetailScreenProps) {
  const {
    isCreatingNew,
    name,
    setName,
    parentFolderId,
    setParentFolderId,
    eligibleParents,
    childFolders,
    items,
    availableToPick,
    showPicker,
    setShowPicker,
    pickerTypeFilter,
    setPickerTypeFilter,
    isLoading,
    isSaving,
    notFound,
    errorMessage,
    handleSaveFolder,
    handleDeleteFolder,
    handleAddMember,
    handleRemoveMember,
    openMemberRecord,
    openChildFolder,
    goBackToList,
  } = useFolderDetail(folderId);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerState}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (notFound) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerState}>
          <Text style={styles.emptyTitle}>Folder not found</Text>
          <Text style={styles.emptyMessage}>
            This folder may have been deleted.
          </Text>
          <View style={styles.headerRow}>
            <AppButton title="Back to Folders" onPress={goBackToList} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.editorKeyboardWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.editorTopBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to folders"
            onPress={goBackToList}
            style={styles.topBarButton}
          >
            <Text style={styles.topBarBackLabel}>← Back</Text>
          </Pressable>

          <View style={styles.topBarActionGroup}>
            {!isCreatingNew ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Delete folder"
                onPress={handleDeleteFolder}
                style={styles.topBarButton}
              >
                <Text style={styles.topBarDeleteLabel}>Delete</Text>
              </Pressable>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Save folder"
              disabled={isSaving}
              onPress={handleSaveFolder}
              style={({ pressed }) => [
                styles.primaryAction,
                pressed && styles.primaryActionPressed,
              ]}
            >
              <Text style={styles.primaryActionLabel}>
                {isSaving ? 'Saving...' : 'Save'}
              </Text>
            </Pressable>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {errorMessage ? (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorBannerText}>{errorMessage}</Text>
            </View>
          ) : null}

          <View style={styles.sectionCard}>
            <Text style={styles.fieldLabel}>Folder Name</Text>
            <TextInput
              accessibilityLabel="Folder name"
              onChangeText={setName}
              placeholder="e.g., School, Work, Personal"
              placeholderTextColor={colors.muted}
              style={styles.textInput}
              value={name}
            />

            <Text style={styles.fieldLabel}>Parent Folder (optional)</Text>
            <View style={styles.chipsWrap}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: parentFolderId === null }}
                onPress={() => setParentFolderId(null)}
                style={[
                  styles.chip,
                  parentFolderId === null && styles.chipActive,
                ]}
              >
                <Text
                  style={[
                    styles.chipLabel,
                    parentFolderId === null && styles.chipLabelActive,
                  ]}
                >
                  None (Root)
                </Text>
              </Pressable>

              {eligibleParents.map((parent) => {
                const selected = parentFolderId === parent.id;
                return (
                  <Pressable
                    key={parent.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setParentFolderId(parent.id)}
                    style={[styles.chip, selected && styles.chipActive]}
                  >
                    <Text
                      style={[
                        styles.chipLabel,
                        selected && styles.chipLabelActive,
                      ]}
                    >
                      {parent.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {!isCreatingNew && childFolders.length > 0 ? (
            <View style={styles.sectionCard}>
              <Text style={styles.fieldLabel}>Subfolders</Text>
              {childFolders.map((child) => (
                <View key={child.id} style={styles.rowItem}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => openChildFolder(child.id)}
                    style={styles.rowMainButton}
                  >
                    <View style={styles.typeBadge}>
                      <Text style={styles.typeBadgeText}>Folder</Text>
                    </View>
                    <Text style={styles.rowTitle} numberOfLines={1}>
                      {child.name}
                    </Text>
                  </Pressable>
                </View>
              ))}
            </View>
          ) : null}

          {!isCreatingNew ? (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.fieldLabel}>Items in Folder</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setShowPicker(!showPicker)}
                  style={styles.secondarySmallBtn}
                >
                  <Text style={styles.secondarySmallBtnLabel}>
                    {showPicker ? 'Close' : '+ Add Item'}
                  </Text>
                </Pressable>
              </View>

              {items.length === 0 ? (
                <Text style={styles.hintText}>
                  No items assigned yet. Tap "+ Add Item" to include notes,
                  tasks, or events.
                </Text>
              ) : (
                items.map((item) => (
                  <View key={item.membershipId} style={styles.rowItem}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => openMemberRecord(item)}
                      style={styles.rowMainButton}
                    >
                      <View style={styles.typeBadge}>
                        <Text style={styles.typeBadgeText}>
                          {getRecordTypeLabel(item.targetType)}
                        </Text>
                      </View>
                      <Text style={styles.rowTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                    </Pressable>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${item.title} from folder`}
                      onPress={() => handleRemoveMember(item)}
                      style={styles.unlinkButton}
                    >
                      <Text style={styles.deleteText}>✕</Text>
                    </Pressable>
                  </View>
                ))
              )}

              {showPicker ? (
                <View style={styles.pickerBox}>
                  <View style={styles.chipsWrap}>
                    {PICKER_FILTERS.map((filterOpt) => {
                      const active = pickerTypeFilter === filterOpt.key;
                      return (
                        <Pressable
                          key={filterOpt.key}
                          accessibilityRole="button"
                          accessibilityState={{ selected: active }}
                          onPress={() => setPickerTypeFilter(filterOpt.key)}
                          style={[styles.chip, active && styles.chipActive]}
                        >
                          <Text
                            style={[
                              styles.chipLabel,
                              active && styles.chipLabelActive,
                            ]}
                          >
                            {filterOpt.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  {availableToPick.length === 0 ? (
                    <Text style={styles.hintText}>
                      No unlinked items available in this category.
                    </Text>
                  ) : (
                    availableToPick.map((candidate) => (
                      <View
                        key={`${candidate.targetType}:${candidate.targetId}`}
                        style={styles.rowItem}
                      >
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => handleAddMember(candidate)}
                          style={styles.rowMainButton}
                        >
                          <View style={styles.typeBadge}>
                            <Text style={styles.typeBadgeText}>
                              {getRecordTypeLabel(candidate.targetType)}
                            </Text>
                          </View>
                          <Text style={styles.rowTitle} numberOfLines={1}>
                            {candidate.title}
                          </Text>
                        </Pressable>
                      </View>
                    ))
                  )}
                </View>
              ) : null}
            </View>
          ) : (
            <AppButton
              disabled={isSaving}
              onPress={handleSaveFolder}
              title={isSaving ? 'Creating folder...' : 'Create Folder'}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
