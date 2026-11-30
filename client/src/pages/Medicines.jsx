import { useEffect, useState, useCallback } from 'react';
import { api } from '../api.js';
import useMembers from '../components/useMembers.js';
import MemberPicker from '../components/MemberPicker.jsx';
import MedicineList from '../components/MedicineList.jsx';

const today = () => new Date().toLocaleDateString('en-CA');
const blank = { name: '', dosage: '', durationDays: 7, stock: 14, startDate: today(), times: ['08:00'] };

export default function Medicines() {
  const { members, selected, setSelected, loading } = useMembers();
  const [meds, setMeds] = useState([]);
  const [form, setForm] = useState(blank);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    if (selected) api(`/medicines?member=${selected}`).then(setMeds).catch((e) => setErr(e.message));
  }, [selected]);
  useEffect(load, [load]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setTime = (i, v) => setForm({ ...form, times: form.times.map((t, idx) => (idx === i ? v : t)) });

  const add = async (e) => {
    e.preventDefault();
    try {
      await api('/medicines', {
        method: 'POST',
        body: { ...form, member: selected, durationDays: Number(form.durationDays), stock: Number(form.stock) },
      });
      setForm(blank);
      setErr('');
      load();
    } catch (ex) {
      setErr(ex.message);
    }
  };

  const refill = async (m) => {
    const q = Number(prompt(`How many tablets did you add for ${m.name}?`, '10'));
    if (q > 0) { await api(`/medicines/${m._id}/refill`, { method: 'PATCH', body: { quantity: q } }); load(); }
  };
  const remove = async (m) => {
    if (confirm(`Remove ${m.name}?`)) { await api(`/medicines/${m._id}`, { method: 'DELETE' }); load(); }
  };

  if (loading) return <p className="muted">Loading…</p>;
  if (!members.length) return <p className="card">Add a family member first.</p>;

  return (
    <>
      <div className="row between wrap">
        <h1>Medicines</h1>
        <MemberPicker members={members} value={selected} onChange={setSelected} />
      </div>

      <form className="card" onSubmit={add}>
        <h2>Add medicine</h2>
        <div className="form-grid">
          <input placeholder="Medicine name" value={form.name} onChange={set('name')} required />
          <input placeholder="Dosage (e.g. 500 mg)" value={form.dosage} onChange={set('dosage')} />
          <label>Course (days)<input type="number" min="1" value={form.durationDays} onChange={set('durationDays')} required /></label>
          <label>Stock (tablets)<input type="number" min="0" value={form.stock} onChange={set('stock')} required /></label>
          <label>Start date<input type="date" value={form.startDate} onChange={set('startDate')} required /></label>
        </div>
        <div className="times">
          <span>Dose times:</span>
          {form.times.map((t, i) => (
            <span key={i} className="time-input">
              <input type="time" value={t} onChange={(e) => setTime(i, e.target.value)} required />
              {form.times.length > 1 && <button type="button" onClick={() => setForm({ ...form, times: form.times.filter((_, x) => x !== i) })}>×</button>}
            </span>
          ))}
          <button type="button" className="btn ghost small" onClick={() => setForm({ ...form, times: [...form.times, '20:00'] })}>+ time</button>
        </div>
        {err && <p className="error">{err}</p>}
        <button className="btn">Save medicine</button>
      </form>

      <section className="card">
        <h2>Current medicines</h2>
        <MedicineList medicines={meds} onRefill={refill} onRemove={remove} />
      </section>
    </>
  );
}
