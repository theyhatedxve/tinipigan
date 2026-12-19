import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { DesktopButton } from './DesktopButton';

export type DesktopNote = { id: string; title: string; body: string };
export const blankNote: DesktopNote = { id: '', title: '', body: '' };

export function DesktopNotesPanel({ notes, draft, original, busy, dirty, onChange, onSave }: {
  notes: DesktopNote[];
  draft: DesktopNote;
  original: DesktopNote;
  busy: boolean;
  dirty: boolean;
  onChange: (note: DesktopNote) => void;
  onSave: () => void;
}) {
  return (
    <View style={styles.workspace}>
      <View style={styles.sidebar}>
        <Text accessibilityRole="header" style={styles.heading}>Notes</Text>
        <DesktopButton title="New note" disabled={busy || dirty} onPress={() => onChange(blankNote)} />
        <ScrollView keyboardShouldPersistTaps="handled">
          {notes.length === 0 && <Text style={styles.secondary}>No saved notes yet.</Text>}
          {notes.map((note) => (
            <Pressable key={note.id} accessibilityRole="button" disabled={busy || dirty}
              accessibilityState={{ selected: note.id === draft.id }}
              style={[styles.note, note.id === draft.id && styles.selected]} onPress={() => onChange(note)}>
              <Text numberOfLines={1} style={styles.noteTitle}>{note.title}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <View style={styles.editor}>
        <Text style={styles.secondary}>Title</Text>
        <TextInput accessibilityLabel="Title" style={styles.input} value={draft.title}
          onChangeText={(title) => onChange({ ...draft, title })} maxLength={300} editable={!busy} />
        <Text style={styles.secondary}>Note</Text>
        <TextInput accessibilityLabel="Note" style={[styles.input, styles.body]} multiline
          value={draft.body} maxLength={200000} editable={!busy}
          onChangeText={(body) => onChange({ ...draft, body })} />
        <View style={styles.actions}>
          <DesktopButton title="Save note" disabled={busy || !dirty || !draft.title.trim()} onPress={onSave} />
          <DesktopButton title="Discard changes" disabled={busy || !dirty} onPress={() => onChange(original)} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  workspace: { flex: 1, flexDirection: 'row' },
  sidebar: { width: 235, padding: 18, backgroundColor: '#eee6f8', gap: 12 },
  heading: { color: '#2b0d4f', fontSize: 22, fontWeight: '700' },
  secondary: { color: '#4d425e', fontSize: 14 },
  note: { padding: 10, borderRadius: 7 },
  selected: { backgroundColor: '#dec8f7' },
  noteTitle: { color: '#2b0d4f', fontWeight: '600' },
  editor: { flex: 1, padding: 20, gap: 10 },
  input: { borderWidth: 1, borderColor: '#cfc2de', borderRadius: 8, color: '#261735',
    minHeight: 42, padding: 10, backgroundColor: '#fff' },
  body: { flex: 1, textAlignVertical: 'top' },
  actions: { flexDirection: 'row', gap: 10 },
});
