import { useState } from 'react';
import { DesignIcon, Empty, PageBar, StudioDialog } from '../components/StudioUI';
import type { EditorProps } from '../components/useDraft';
import { dateKey, shortDate } from '../data/studio';
import { workspace, type Task } from '../data/workspace';

const blank: Task = { id: '', title: '', dueDate: null, reminderAt: null, completed: false };
const groups = ['To Do', 'In Progress', 'Completed'] as const;
type Group = typeof groups[number];
function status(task: Task): Group { return task.completed ? 'Completed' : task.inProgress ? 'In Progress' : 'To Do'; }
function reminderInput(timestamp: number | null) {
  if (timestamp === null) return '';
  const date = new Date(timestamp);
  return new Date(timestamp - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function Tasks({ records, selection, busy, run, error }: EditorProps & { records: Task[] }) {
  const [draft, setDraft] = useState<Task | undefined>(() => selection === 'new' ? blank : records.find((item) => item.id === selection));
  const [ascending, setAscending] = useState(true);
  const ordered = [...records].sort((a, b) => (ascending ? 1 : -1) * (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999'));
  const completed = records.filter((task) => task.completed).length;
  function add(group: Group) {
    setDraft({ ...blank, completed: group === 'Completed', inProgress: group === 'In Progress' });
  }
  return <section className="studio">
    <PageBar title={'Tasks · ' + (records.length - completed) + ' Open · ' + completed + ' Completed'}>
      <button onClick={() => setAscending(!ascending)}>Sort: Due Date {ascending ? '↑' : '↓'}</button>
      <button className="primary" disabled={busy} onClick={() => add('To Do')}><DesignIcon name="light-plus" /> New Task</button>
    </PageBar>
    <div className="studio-main task-board">{groups.map((group, groupIndex) => {
      const items = ordered.filter((task) => status(task) === group);
      return <section className="zone" key={group}>
        <div className="section-head"><h2><i className={'status-dot task-group-' + groupIndex} />{group} <small className="count">{items.length}</small></h2>
          <button className="link" disabled={busy} onClick={() => add(group)}>+ Add</button></div>
        {!items.length && <Empty>No {group.toLowerCase()} tasks.</Empty>}
        {items.map((task) => <div className="data-row task-row" key={task.id}>
          <button className="task-check" type="button" aria-pressed={task.completed} aria-label={(task.completed ? 'Reopen ' : 'Complete ') + task.title}
            disabled={busy} onClick={() => run(() => workspace.saveTask({ ...task, completed: !task.completed }))}>{task.completed && <DesignIcon name="task-done" />}</button>
          <button className="task-name" disabled={busy} onClick={() => setDraft(task)}><strong>{task.title}</strong><small>{task.description}</small></button>
          <time className={'mono ' + (!task.completed && task.dueDate && task.dueDate < dateKey() ? 'warning-text' : 'muted')}>
            {task.dueDate ? shortDate(task.dueDate) : 'Anytime'}</time>
          {task.priority && <small className={'badge ' + ({ high: 'danger', medium: 'warning', low: 'success' }[task.priority])}>{task.priority}</small>}
        </div>)}
      </section>;
    })}</div>
    {draft && <StudioDialog title={draft.id ? 'Edit Task' : 'New Task'} busy={busy} onClose={() => setDraft(undefined)}>
      <form className="fields" onSubmit={(event) => {
        event.preventDefault();
        run(() => workspace.saveTask(draft), () => setDraft(undefined));
      }}>
        {error && <p role="alert" className="error">{error}</p>}
        <label>Task title<input required maxLength={300} value={draft.title} disabled={busy}
          onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></label>
        <label>Description<textarea maxLength={2000} value={draft.description ?? ''} disabled={busy}
          onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label>
        <div className="three-fields">
          <label>Status<select value={status(draft)} onChange={(event) => setDraft({
            ...draft, completed: event.target.value === 'Completed', inProgress: event.target.value === 'In Progress',
          })}>{groups.map((group) => <option key={group}>{group}</option>)}</select></label>
          <label>Priority<select value={draft.priority ?? ''} onChange={(event) => setDraft({ ...draft, priority: (event.target.value || undefined) as Task['priority'] })}>
            <option value="">None</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
          </select></label>
          <label>Due date<input type="date" min="0001-01-01" max="9999-12-31" value={draft.dueDate ?? ''} disabled={busy}
            onChange={(event) => setDraft({ ...draft, dueDate: event.target.value || null })} /></label>
        </div>
        <label>Reminder date and time<input type="datetime-local" max="9999-12-30T23:59" value={reminderInput(draft.reminderAt)}
          disabled={busy} onChange={(event) => {
            const time = event.target.value ? new Date(event.target.value).getTime() : null;
            if (time === null || Number.isFinite(time)) setDraft({ ...draft, reminderAt: time });
          }} /></label>
        <p className="muted">Reminders run while the workspace is unlocked, even when minimized.</p>
        <button className="primary" disabled={busy || !draft.title.trim()}>Save Task</button>
      </form>
    </StudioDialog>}
  </section>;
}
