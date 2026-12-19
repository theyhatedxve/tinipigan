import { RecordList } from '../components/RecordList';
import { useDraft, type EditorProps } from '../components/useDraft';
import { workspace, type Task } from '../data/workspace';

const blankTask: Task = { id: '', title: '', dueDate: null, reminderAt: null, completed: false };

function reminderInput(timestamp: number | null) {
  if (timestamp === null) return '';
  const date = new Date(timestamp);
  return new Date(timestamp - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function Tasks({ records, selection, onDirty, busy, run }: EditorProps & { records: Task[] }) {
  const { draft, dirty, select, setDraft, discard } = useDraft(blankTask, records, selection, onDirty);
  function save(task: Task) {
    run(() => workspace.saveTask(task), (next) => select(next.tasks[0]));
  }

  return (
    <div className="workspace">
      <RecordList title="Tasks" records={records} selected={draft.id} disabled={busy || dirty}
        onNew={() => select(blankTask)} onSelect={select} label={(task) => <>
          {task.title}
          {task.completed && <small>Completed</small>}
          {task.dueDate && <small>Due {task.dueDate}</small>}
          {!task.completed && task.reminderAt !== null && <small>Reminder {new Date(task.reminderAt).toLocaleString()}</small>}
        </>} />
      <form className="editor" onSubmit={(event) => { event.preventDefault(); save(draft); }}>
        <label>Task title<input required maxLength={300} value={draft.title} disabled={busy}
          onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></label>
        <label>Due date<input type="date" min="0001-01-01" max="9999-12-31" value={draft.dueDate ?? ''} disabled={busy}
          onChange={(event) => setDraft({ ...draft, dueDate: event.target.value || null })} /></label>
        <label>Reminder date and time<input type="datetime-local" max="9999-12-30T23:59" value={reminderInput(draft.reminderAt)}
          disabled={busy} onChange={(event) => {
            const value = event.target.value;
            const time = value ? new Date(value).getTime() : null;
            if (time === null || Number.isFinite(time)) setDraft({ ...draft, reminderAt: time });
          }} /></label>
        <p className="muted">Reminders run while the workspace is unlocked, even when minimized.</p>
        <div className="actions">
          <button className="primary" disabled={busy || !dirty || !draft.title.trim()}>Save task</button>
          {draft.id && <button type="button" disabled={busy || dirty}
            onClick={() => save({ ...draft, completed: !draft.completed })}>{draft.completed ? 'Reopen task' : 'Mark complete'}</button>}
          {dirty && <button type="button" disabled={busy} onClick={discard}>Discard changes</button>}
        </div>
      </form>
    </div>
  );
}
