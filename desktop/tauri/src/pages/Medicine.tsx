import { useState, type FormEvent } from 'react';
import { DesignIcon, Empty, Meter, PageBar, StudioDialog } from '../components/StudioUI';
import type { EditorProps } from '../components/useDraft';
import { changeStudio, dateKey, scheduled, shortDate, type Medication, type Studio } from '../data/studio';

const blank: Medication = { id: '', name: '', instructions: '', unit: 'tablets', stock: 0, lowStock: 5, perDose: 1, times: [] };

export function Medicine({ studio, busy, run, error }: Pick<EditorProps, 'busy' | 'run' | 'error'> & { studio: Studio }) {
  const [editing, setEditing] = useState<Medication>();
  const [history, setHistory] = useState(false);
  const [restockId, setRestockId] = useState('');
  const [quantity, setQuantity] = useState(30);
  const low = studio.medicines.filter((med) => med.stock <= med.lowStock);
  const restock = studio.medicines.find((med) => med.id === restockId) ?? low[0] ?? studio.medicines[0];
  const today = dateKey();
  const doses = scheduled(studio, today);
  const taken = doses.filter((slot) => slot.dose).length;
  const recentStart = new Date();
  recentStart.setDate(recentStart.getDate() - 6);
  const lastWeek = studio.doses.filter((dose) => dose.date >= dateKey(recentStart) && dose.date <= today).length;
  const names = new Map(studio.medicines.map((med) => [med.id, med.name]));

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (key: string) => String(form.get(key) ?? '').trim();
    if (!editing) return;
    run(() => changeStudio({ type: 'medication', value: { id: editing.id, name: text('name'), instructions: text('instructions'),
      unit: text('unit'), stock: Number(text('stock')), lowStock: Number(text('lowStock')), perDose: Number(text('perDose')),
      times: text('times').split(',').map((time) => time.trim()).filter(Boolean) } }), () => setEditing(undefined));
  }

  function historyRows(limit: number) {
    return studio.doses.slice(0, limit).map((dose) => <div className="data-row" key={dose.medicationId + dose.date + dose.time}>
      <span>{names.get(dose.medicationId)} · Taken<small>{shortDate(dose.date)} · Scheduled {dose.time}</small></span>
      <span className="mono muted">{new Date(dose.loggedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
    </div>);
  }

  return <section className="studio">
    <PageBar title="Medicine & Health · Schedule & Stock">
      <button onClick={() => setHistory(true)}>Dose History</button>
      <button className="primary" onClick={() => setEditing(blank)}><DesignIcon name="light-plus" /> Add Medication</button>
    </PageBar>
    <div className="studio-grid">
      <div className="studio-main">
        {low.length > 0 && <div className="notice warning"><span>Refill reminder: {low[0].name} has {low[0].stock} {low[0].unit} remaining.</span>
          <button className="link" onClick={() => { setRestockId(low[0].id); document.getElementById('restock-amount')?.focus(); }}>Restock Now →</button></div>}
        <section>
          <div className="section-head"><h2>Due Today · {taken} of {doses.length} taken</h2><time className="mono muted" dateTime={today}>{shortDate(today)}</time></div>
          {doses.length === 0 && <Empty>No doses scheduled today.</Empty>}
          {doses.map(({ med, time, date, dose }) => <div className="data-row schedule-row" key={med.id + time}>
            <span className={'tile-icon ' + (dose ? 'taken' : '')}><DesignIcon name="light-pill1" /></span>
            <span className="grow"><strong>{med.name}</strong><small>{med.instructions || med.perDose + ' ' + med.unit} · {med.stock} in stock</small></span>
            <time className="mono" dateTime={time}>{time}</time>
            {dose ? <span className="badge success">Taken</span> : <button className="primary" disabled={busy}
              onClick={() => run(() => changeStudio({ type: 'dose', value: { medicationId: med.id, time, date } }))}>Mark Taken</button>}
          </div>)}
        </section>
        <section className="zone"><h2>Active Medications Inventory</h2>
          {studio.medicines.length === 0 && <Empty>Add a medication to track the schedule and local stock.</Empty>}
          {studio.medicines.map((med) => <button className="data-row inventory-row" key={med.id} onClick={() => setEditing(med)}>
            <span><strong>{med.name}</strong><small>{med.times.join(', ') || 'No daily schedule'}</small></span>
            <Meter value={med.stock / Math.max(med.stock, med.lowStock * 4, 1)} label={med.name + ' stock relative to refill threshold'} />
            <small className={med.stock <= med.lowStock ? 'warning-text' : 'success'}>{med.stock} {med.unit}{med.stock <= med.lowStock ? ' · Low' : ''}</small>
          </button>)}
        </section>
      </div>
      <aside className="studio-aside">
        <section className="dark-card"><small>7-Day Dose History</small><strong className="health-count">{lastWeek}</strong><small>Doses logged in the last seven days</small></section>
        <section><h2>Quick Restock</h2>
          {restock ? <form className="fields" onSubmit={(event) => {
            event.preventDefault();
            run(() => changeStudio({ type: 'restock', value: { medicationId: restock.id, quantity } }));
          }}>
            <label>Medication<select value={restock.id} onChange={(event) => setRestockId(event.target.value)}>
              {studio.medicines.map((med) => <option key={med.id} value={med.id}>{med.name}</option>)}
            </select></label>
            <small className="warning-text">{restock.stock} {restock.unit} remaining</small>
            <div className="segments">{[10, 30, 60].map((amount) => <button type="button" key={amount} aria-pressed={quantity === amount}
              onClick={() => setQuantity(amount)}>+{amount}</button>)}</div>
            <label>Quantity<input id="restock-amount" type="number" min="1" max="100000" step="1" value={quantity || ''}
              onChange={(event) => setQuantity(Number(event.target.value))} required /></label>
            <button disabled={busy || quantity < 1}>Confirm Restock</button>
          </form> : <Empty>Add a medication to restock it here.</Empty>}
        </section>
        <section className="zone"><h2>Recent Dose Log</h2>
          {studio.doses.length === 0 ? <Empty>No doses logged.</Empty> : historyRows(4)}
        </section>
      </aside>
    </div>
    {editing && <StudioDialog title={editing.id ? 'Edit Medication' : 'Add Medication'} busy={busy} onClose={() => setEditing(undefined)}>
      <form className="fields" onSubmit={submit}>
        {error && <p role="alert" className="error">{error}</p>}
        <label>Name<input name="name" maxLength={120} defaultValue={editing.name} required /></label>
        <label>Instructions<input name="instructions" maxLength={500} defaultValue={editing.instructions} /></label>
        <label>Unit<input name="unit" maxLength={40} defaultValue={editing.unit} required /></label>
        <div className="three-fields">
          <label>In stock<input name="stock" type="number" min="0" max="100000" defaultValue={editing.stock} required /></label>
          <label>Refill threshold<input name="lowStock" type="number" min="0" max="100000" defaultValue={editing.lowStock} required /></label>
          <label>Units per dose<input name="perDose" type="number" min="1" max="1000" defaultValue={editing.perDose} required /></label>
        </div>
        <label>Daily times, separated by commas<input name="times" maxLength={56} defaultValue={editing.times.join(', ')} placeholder="08:00, 20:00" /></label>
        <button className="primary" disabled={busy}>Save Medication</button>
      </form>
    </StudioDialog>}
    {history && <StudioDialog title="Dose History" busy={false} onClose={() => setHistory(false)}>
      {studio.doses.length ? historyRows(studio.doses.length) : <Empty>No doses logged.</Empty>}
    </StudioDialog>}
  </section>;
}
