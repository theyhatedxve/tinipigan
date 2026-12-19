import { useState, type FormEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DesignIcon, PageBar, StudioDialog } from '../components/StudioUI';
import type { EditorProps } from '../components/useDraft';
import { changeStudio, dateKey, localDate, money, scheduled, type CalendarEvent } from '../data/studio';
import type { Workspace } from '../data/workspace';

const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const formatMonth = (date: Date) => date.toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });

export function Calendar({ data, busy, run, error, onTask }: Pick<EditorProps, 'busy' | 'run' | 'error'> & {
  data: Workspace; onTask: (id?: string) => void;
}) {
  const [selected, setSelected] = useState(dateKey);
  const [view, setView] = useState<'Week' | 'Month' | 'Year'>('Month');
  const [editing, setEditing] = useState<CalendarEvent>();
  const date = localDate(selected);
  const start = view === 'Week' ? new Date(date) : new Date(date.getFullYear(), date.getMonth(), 1, 12);
  start.setDate(start.getDate() - start.getDay());
  const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0, 12);
  const gridCount = view === 'Week' ? 7 : Math.ceil(Math.round((endOfMonth.getTime() - start.getTime()) / 86400000 + 1) / 7) * 7;
  const days = Array.from({ length: gridCount }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
  const { events, finance, medicines } = data.studio;
  const dayTasks = data.tasks.filter((task) => task.dueDate === selected);
  const dayEvents = events.filter((event) => event.date === selected).sort((a, b) => a.time.localeCompare(b.time));
  const dayLedger = finance.ledger.filter((entry) => entry.date === selected);
  const lowStock = medicines.filter((med) => med.stock <= med.lowStock);
  const monthIncome = finance.ledger.filter((entry) => entry.kind === 'income' && entry.date.startsWith(selected.slice(0, 7)))
    .reduce((sum, entry) => sum + entry.cents, 0);

  function navigate(direction: number) {
    const next = new Date(date);
    if (view === 'Year') next.setFullYear(date.getFullYear() + direction, 0, 1);
    else if (view === 'Week') next.setDate(date.getDate() + direction * 7);
    else next.setMonth(date.getMonth() + direction, 1);
    setSelected(dateKey(next));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const form = new FormData(event.currentTarget);
    const get = (key: string) => String(form.get(key) ?? '').trim();
    const value = { id: editing.id, title: get('title'), date: get('date'), time: get('time'), notes: get('notes') };
    run(() => changeStudio({ type: 'event', value }), () => { setSelected(value.date); setEditing(undefined); });
  }

  return <section className="studio">
    <PageBar title={view === 'Year' ? date.getFullYear() : formatMonth(date)}>
      <div className="segments">{(['Week', 'Month', 'Year'] as const).map((mode) =>
        <button key={mode} aria-pressed={view === mode} onClick={() => setView(mode)}>{mode}</button>)}</div>
      <button aria-label="Previous period" onClick={() => navigate(-1)}><ChevronLeft size={15} /></button>
      <button onClick={() => setSelected(dateKey())}>Today</button>
      <button aria-label="Next period" onClick={() => navigate(1)}><ChevronRight size={15} /></button>
      <button className="primary" onClick={() => setEditing({ id: '', title: '', date: selected, time: '', notes: '' })}>
        <DesignIcon name="light-plus" /> Add Event
      </button>
    </PageBar>
    <div className="studio-grid calendar-grid">
      <div className="studio-main">
        {view === 'Year' ? <div className="year-grid">{Array.from({ length: 12 }, (_, index) => {
          const month = new Date(date.getFullYear(), index, 1, 12);
          return <button key={index} onClick={() => { setSelected(dateKey(month)); setView('Month'); }}>
            {month.toLocaleDateString('en-PH', { month: 'long' })}</button>;
        })}</div> : <>
          <div className="week-grid weekdays">{weekday.map((day) => <span key={day}>{day}</span>)}</div>
          <div className="week-grid calendar-days">{days.map((day) => {
            const key = dateKey(day);
            const items = [
              ...events.filter((item) => item.date === key).map((item) => ({ name: item.title, kind: 'accent' })),
              ...data.tasks.filter((item) => item.dueDate === key).map((item) => ({ name: item.title, kind: item.completed ? 'success' : 'warning' })),
              ...finance.ledger.filter((item) => item.date === key).map((item) => ({ name: money(item.cents), kind: item.kind === 'income' ? 'success' : 'neutral' })),
            ];
            return <button type="button" key={key} className={'day' + (day.getMonth() !== date.getMonth() ? ' other-month' : '')}
              aria-label={day.toLocaleDateString('en-PH', { dateStyle: 'full' }) + ', ' + items.length + ' items'}
              aria-pressed={key === selected} onClick={() => setSelected(key)}>
              {day.getDate()}{items.slice(0, 3).map((item, index) => <span key={index} className={'day-tag ' + item.kind}>{item.name}</span>)}
              {items.length > 3 && <small>+{items.length - 3} more</small>}
            </button>;
          })}</div>
        </>}
      </div>
      <aside className="studio-aside">
        <section><h2>{date.toLocaleDateString('en-PH', { weekday: 'long', month: 'short', day: 'numeric' })}</h2>
          {dayEvents.map((item) => <button className="summary-box" key={item.id} onClick={() => setEditing(item)}><small>{item.time || 'All day'}</small>{item.title}</button>)}
          {dayTasks.map((task) => <button className="summary-box" key={task.id} onClick={() => onTask(task.id)}><small>Due task</small>{task.title}</button>)}
          {dayLedger.map((entry) => <div className="summary-box" key={entry.id}><small>{entry.title}</small>{money(entry.cents)}</div>)}
          {scheduled(data.studio, selected).map((slot) => <div className="summary-box" key={slot.med.id + slot.time}>
            <small>{slot.time} · {slot.dose ? 'Dose logged' : 'Dose scheduled'}</small>{slot.med.name}</div>)}
          <button className="link" onClick={() => onTask()}>+ Add Task</button>
        </section>
        <section className="zone"><h2>Month Snapshot</h2>
          <dl className="summary-list"><div><dt>Total Income</dt><dd>{money(monthIncome)}</dd></div>
            <div><dt>Open Tasks</dt><dd>{data.tasks.filter((task) => !task.completed).length}</dd></div>
            <div><dt>Refills Due</dt><dd>{lowStock.length} meds</dd></div></dl>
        </section>
      </aside>
    </div>
    {editing && <StudioDialog title={editing.id ? 'Edit Event' : 'Add Event'} busy={busy} onClose={() => setEditing(undefined)}>
      <form className="fields" onSubmit={submit}>
        {error && <p role="alert" className="error">{error}</p>}
        <label>Title<input name="title" required maxLength={300} defaultValue={editing.title} /></label>
        <label>Date<input name="date" type="date" required min="0001-01-01" max="9999-12-31" defaultValue={editing.date} /></label>
        <label>Time<input name="time" type="time" defaultValue={editing.time} /></label>
        <label>Notes<textarea name="notes" maxLength={2000} defaultValue={editing.notes} /></label>
        <div className="actions"><button className="primary" disabled={busy}>Save Event</button>
          {editing.id && <button type="button" className="danger" disabled={busy} onClick={() => {
            if (window.confirm('Delete this calendar event?')) run(() => changeStudio({ type: 'deleteEvent', value: editing.id }), () => setEditing(undefined));
          }}>Delete Event</button>}</div>
      </form>
    </StudioDialog>}
  </section>;
}
