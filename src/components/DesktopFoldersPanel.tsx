import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { DesktopButton } from './DesktopButton';
import type { DesktopNote } from './DesktopNotesPanel';
import type { DesktopTask } from './DesktopTasksPanel';

export type DesktopFolder = { id: string; name: string };
export type FolderItem = { itemId: string; title: string; type: 'note' | 'task' };
export type FolderMove = Pick<FolderItem, 'itemId' | 'type'> & { folderId: string | null };
export type DesktopOrganization = {
  folders: DesktopFolder[];
  memberships: (FolderMove & { folderId: string })[];
};

export const blankFolder: DesktopFolder = { id: '', name: '' };
export const emptyOrganization: DesktopOrganization = { folders: [], memberships: [] };

export function DesktopFoldersPanel({ organization, draft, original, notes, tasks, busy, dirty, onChange, onSave, onMove, onOpen }: {
  organization: DesktopOrganization;
  draft: DesktopFolder;
  original: DesktopFolder;
  notes: DesktopNote[];
  tasks: DesktopTask[];
  busy: boolean;
  dirty: boolean;
  onChange: (folder: DesktopFolder) => void;
  onSave: () => void;
  onMove: (move: FolderMove) => void;
  onOpen: (item: FolderItem) => void;
}) {
  const { folders, memberships } = organization;
  const items: FolderItem[] = [
    ...notes.map(({ id, title }) => ({ itemId: id, title, type: 'note' as const })),
    ...tasks.map(({ id, title }) => ({ itemId: id, title, type: 'task' as const })),
  ];
  const keyFor = ({ type, itemId }: FolderItem) => `${type}:${itemId}`;
  const location = new Map(memberships.map(({ type, itemId, folderId }) => [`${type}:${itemId}`, folderId]));
  const names = new Map(folders.map(({ id, name }) => [id, name]));
  const contents = items.filter((item) => location.get(keyFor(item)) === draft.id);
  const available = items.filter((item) => location.get(keyFor(item)) !== draft.id);

  return (
    <View style={styles.workspace}>
      <View style={styles.sidebar}>
        <Text accessibilityRole="header" style={styles.heading}>Folders</Text>
        <DesktopButton title="New folder" disabled={busy || dirty} onPress={() => onChange(blankFolder)} />
        <ScrollView keyboardShouldPersistTaps="handled">
          {folders.length === 0 && <Text style={styles.secondary}>No folders yet.</Text>}
          {folders.map((folder) => (
            <Pressable key={folder.id} accessibilityRole="button" disabled={busy || dirty}
              accessibilityState={{ selected: folder.id === draft.id }}
              style={[styles.folder, folder.id === draft.id && styles.selected]} onPress={() => onChange(folder)}>
              <Text numberOfLines={1} style={styles.title}>{folder.name}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <Text style={styles.secondary}>Folder name</Text>
        <TextInput accessibilityLabel="Folder name" style={styles.input} value={draft.name}
          onChangeText={(name) => onChange({ ...draft, name })} editable={!busy} maxLength={120} />
        <DesktopButton title={draft.id ? 'Rename folder' : 'Create folder'}
          disabled={busy || !dirty || !draft.name.trim()} onPress={onSave} />
        {dirty && <DesktopButton title="Discard changes" disabled={busy} onPress={() => onChange(original)} />}
      </View>
      {draft.id ? (
        <ScrollView style={styles.contents} contentContainerStyle={styles.contentSpacing}>
          <Text accessibilityRole="header" style={styles.heading}>{original.name}</Text>
          {contents.length === 0 && <Text style={styles.secondary}>This folder is empty.</Text>}
          {contents.map((item) => (
            <View key={keyFor(item)} style={styles.row}>
              <Pressable accessibilityRole="button" accessibilityLabel={`Open ${item.type} ${item.title}`}
                disabled={busy || dirty} onPress={() => onOpen(item)} style={styles.item}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.secondary}>{item.type === 'note' ? 'Note' : 'Task'}</Text>
              </Pressable>
              <DesktopButton title="Remove" accessibilityLabel={`Remove ${item.type} ${item.title} from folder`}
                disabled={busy || dirty} onPress={() => onMove({ type: item.type, itemId: item.itemId, folderId: null })} />
            </View>
          ))}
          <Text accessibilityRole="header" style={styles.heading}>Move into this folder</Text>
          {available.length === 0 && <Text style={styles.secondary}>No other notes or tasks to move.</Text>}
          {available.map((item) => {
            const currentFolder = names.get(location.get(keyFor(item)) ?? '');
            return (
              <View key={keyFor(item)} style={styles.row}>
                <View style={styles.item}>
                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.secondary}>{item.type === 'note' ? 'Note' : 'Task'} · {currentFolder ?? 'Unfiled'}</Text>
                </View>
                <DesktopButton title="Move here" accessibilityLabel={`Move ${item.type} ${item.title} here`}
                  disabled={busy || dirty} onPress={() => onMove({ type: item.type, itemId: item.itemId, folderId: draft.id })} />
              </View>
            );
          })}
        </ScrollView>
      ) : <Text style={styles.empty}>Choose or create a folder to organize notes and tasks.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  workspace: { flex: 1, flexDirection: 'row' },
  sidebar: { width: 235, padding: 18, backgroundColor: '#eee6f8', gap: 12 },
  heading: { color: '#2b0d4f', fontSize: 22, fontWeight: '700' },
  secondary: { color: '#4d425e', fontSize: 14 },
  folder: { padding: 10, borderRadius: 7 },
  selected: { backgroundColor: '#dec8f7' },
  title: { color: '#2b0d4f', fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#cfc2de', borderRadius: 8, color: '#261735',
    minHeight: 42, padding: 10, backgroundColor: '#fff' },
  contents: { flex: 1 },
  contentSpacing: { padding: 20, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: 8, backgroundColor: '#fff' },
  item: { flex: 1, gap: 4 },
  empty: { padding: 20, color: '#4d425e' },
});
