import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { DesktopButton } from './DesktopButton';

export type DesktopTask = {
  id: string;
  title: string;
  dueDate: string | null;
  completed: boolean;
  reminderAt: number | null;
};

export const blankTask: DesktopTask = { id: '', title: '', dueDate: null, completed: false, reminderAt: null };

function formatReminderInput(timestamp: number | null): string {
  if (timestamp === null) return '';
  const local = new Date(timestamp);
  return new Date(timestamp - local.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

const pickerStyle = {
  alignSelf: 'flex-start', border: '1px solid #cfc2de', borderRadius: 8, color: '#261735',
  background: '#fff', minHeight: 42, padding: '0 10px', font: 'inherit',
} as const;

export function DesktopTasksPanel({ tasks, draft, original, dirty, busy, onChange, onSave }: {
  tasks: DesktopTask[];
  draft: DesktopTask;
  original: DesktopTask;
  dirty: boolean;
  busy: boolean;
  onChange: (task: DesktopTask) => void;
  onSave: (task: DesktopTask) => void;
}) {
  return (
    <View style={styles.workspace}>
      <View style={styles.sidebar}>
        <Text accessibilityRole="header" style={styles.heading}>Tasks</Text>
        <DesktopButton title="New task" disabled={busy || dirty} onPress={() => onChange(blankTask)} />
        <ScrollView keyboardShouldPersistTaps="handled">
          {tasks.length === 0 && <Text style={styles.secondary}>No saved tasks yet.</Text>}
          {tasks.map((task) => (
            <Pressable key={task.id} accessibilityRole="button" disabled={busy || dirty}
              accessibilityState={{ selected: task.id === draft.id }}
              style={[styles.task, task.id === draft.id && styles.selected]}
              onPress={() => onChange(task)}>
              <Text numberOfLines={1} style={styles.title}>{task.title}</Text>
              <Text style={styles.secondary}>{task.completed ? 'Complete' : 'Open'}
                {task.dueDate ? ` · Due ${task.dueDate}` : ''}</Text>
              {task.reminderAt !== null && !task.completed && (
                <Text style={styles.secondary}>Reminder {new Date(task.reminderAt).toLocaleString()}</Text>
              )}
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <View style={styles.editor}>
        <Text style={styles.secondary}>Task title</Text>
        <TextInput accessibilityLabel="Task title" style={styles.input} value={draft.title}
          onChangeText={(title) => onChange({ ...draft, title })} maxLength={300} editable={!busy} />
        <Text style={styles.secondary}>Due date</Text>
        <input aria-label="Due date" type="date" min="0001-01-01" max="9999-12-31"
          disabled={busy} value={draft.dueDate ?? ''}
          onChange={(event) => onChange({ ...draft, dueDate: event.currentTarget.value || null })}
          style={pickerStyle} />
        <Text style={styles.secondary}>Reminder date and time</Text>
        <input aria-label="Reminder date and time" type="datetime-local" max="9999-12-30T23:59"
          disabled={busy} value={formatReminderInput(draft.reminderAt)}
          onChange={(event) => {
            const value = event.currentTarget.value;
            const reminderAt = value === '' ? null : new Date(value).getTime();
            if (reminderAt === null || Number.isFinite(reminderAt)) onChange({ ...draft, reminderAt });
          }} style={pickerStyle} />
        <Text style={styles.secondary}>Reminders run while the workspace is unlocked, even when minimized.</Text>
        <View style={styles.actions}>
          {draft.reminderAt !== null && <DesktopButton title="Clear reminder" disabled={busy}
            onPress={() => onChange({ ...draft, reminderAt: null })} />}
          <DesktopButton title="Save task" disabled={busy || !dirty || !draft.title.trim()}
            onPress={() => onSave(draft)} />
          {draft.id !== '' && <DesktopButton title={draft.completed ? 'Reopen task' : 'Mark complete'}
            disabled={busy || dirty} onPress={() => onSave({ ...draft, completed: !draft.completed })} />}
          {dirty && <DesktopButton title="Discard changes" disabled={busy} onPress={() => onChange(original)} />}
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
  task: { padding: 10, borderRadius: 7, gap: 3 },
  selected: { backgroundColor: '#dec8f7' },
  title: { color: '#2b0d4f', fontWeight: '600' },
  editor: { flex: 1, padding: 20, gap: 10 },
  input: { borderWidth: 1, borderColor: '#cfc2de', borderRadius: 8, color: '#261735',
    minHeight: 42, padding: 10, backgroundColor: '#fff' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
