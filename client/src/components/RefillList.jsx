import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function RefillList({ memberId, refreshKey }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    if (memberId) api(`/insights/refill?member=${memberId}`).then(setItems).catch(() => setItems([]));
  }, [memberId, refreshKey]);

  return (
    <section className="card">
      <h2>🔔 Refill needed</h2>
      {!items.length ? (
        <p className="muted">All stocks look fine for now.</p>
      ) : (
        <ul className="list">
          {items.map((i) => (
            <li key={i._id} className={`row between refill ${i.daysLeft === 0 ? 'urgent' : ''}`}>
              <div>
                <strong>{i.name}</strong>
                <div className="muted">{i.stock} left</div>
              </div>
              <span className="badge warn">{i.message}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
