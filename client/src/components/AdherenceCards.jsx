import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function AdherenceCards({ refreshKey }) {
  const [rows, setRows] = useState([]);
  useEffect(() => {
    api('/insights/adherence').then(setRows).catch(() => setRows([]));
  }, [refreshKey]);

  return (
    <section className="card">
      <h2>📈 Weekly adherence</h2>
      {!rows.length && <p className="muted">No data yet.</p>}
      <div className="grid">
        {rows.map((r) => {
          const pct = r.percentage;
          const tone = pct === null ? '' : pct >= 80 ? 'good' : pct >= 50 ? 'mid' : 'low';
          return (
            <div key={r.memberId} className="stat">
              <div className="row between">
                <strong>{r.name}</strong>
                <span className={`pct ${tone}`}>{pct === null ? '—' : `${pct}%`}</span>
              </div>
              <div className="bar"><div className={`fill ${tone}`} style={{ width: `${pct || 0}%` }} /></div>
              <small className="muted">{r.taken} of {r.total} doses taken (last 7 days)</small>
            </div>
          );
        })}
      </div>
    </section>
  );
}
