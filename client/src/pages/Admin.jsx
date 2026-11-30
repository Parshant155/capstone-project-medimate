import { useEffect, useState, useCallback } from 'react';
import { api } from '../api.js';

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    api('/admin/stats').then(setStats).catch((e) => setErr(e.message));
    api('/admin/users').then(setUsers).catch((e) => setErr(e.message));
  }, []);
  useEffect(load, [load]);

  const remove = async (u) => {
    if (!confirm(`Delete ${u.name} and all their medicines/doses?`)) return;
    try { await api(`/admin/users/${u._id}`, { method: 'DELETE' }); load(); } catch (e) { setErr(e.message); }
  };

  return (
    <>
      <h1>Admin panel</h1>
      {err && <p className="error">{err}</p>}
      {stats && (
        <div className="grid">
          <div className="stat"><small className="muted">Patients</small><div className="big">{stats.users.patient || 0}</div></div>
          <div className="stat"><small className="muted">Caregivers</small><div className="big">{stats.users.caregiver || 0}</div></div>
          <div className="stat"><small className="muted">Active medicines</small><div className="big">{stats.activeMedicines}</div></div>
          <div className="stat"><small className="muted">Doses taken today</small><div className="big">{stats.todayDoses.taken}/{stats.todayDoses.total}</div></div>
        </div>
      )}
      <section className="card">
        <h2>All users</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th></th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email || <span className="muted">managed member</span>}</td>
                  <td><span className={`badge ${u.role}`}>{u.role}</span></td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>{u.role !== 'admin' && <button className="btn small danger" onClick={() => remove(u)}>Delete</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
