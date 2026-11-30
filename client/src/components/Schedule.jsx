import { useEffect, useState, useCallback } from 'react';
import { api } from '../api.js';

const fmt = (t) => {
  const [h, m] = t.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
};

// readOnly=true is used by the caregiver view (no action buttons, different endpoint)
export default function Schedule({ memberId, readOnly = false, onChange }) {
  const [doses, setDoses] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(() => {
    if (!memberId) return;
    const url = readOnly ? `/caregiver/patients/${memberId}/schedule` : `/doses/today?member=${memberId}`;
    api(url).then((d) => { setDoses(d); setErr(''); }).catch((e) => setErr(e.message));
  }, [memberId, readOnly]);

  useEffect(load, [load]);

  const take = async (id) => {
    setBusy(id);
    try {
      await api(`/doses/${id}/take`, { method: 'POST' });
      load();
      onChange?.();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy('');
    }
  };

  const taken = doses.filter((d) => d.taken).length;
  const now = Date.now();

  return (
    <section className="card">
      <div className="row between">
        <h2>Today's schedule {readOnly && <span className="badge caregiver">read-only</span>}</h2>
        {doses.length > 0 && <span className="muted">{taken}/{doses.length} taken</span>}
      </div>
      {err && <p className="error">{err}</p>}
      {!doses.length && !err && <p className="muted">No doses scheduled for today.</p>}
      <ul className="list">
        {doses.map((d) => {
          const overdue = !d.taken && new Date(d.scheduledAt).getTime() < now;
          return (
            <li key={d._id} className={`dose ${d.taken ? 'done' : overdue ? 'overdue' : ''}`}>
              <div className="time">{fmt(d.time)}</div>
              <div className="grow">
                <strong>{d.medicine?.name}</strong>
                <div className="muted">{d.medicine?.dosage}</div>
              </div>
              {d.taken ? (
                <span className="badge ok">✓ Taken</span>
              ) : readOnly ? (
                <span className={`badge ${overdue ? 'warn' : 'pending'}`}>{overdue ? 'Missed / pending' : 'Upcoming'}</span>
              ) : (
                <button className="btn" disabled={busy === d._id} onClick={() => take(d._id)}>
                  Mark taken
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
