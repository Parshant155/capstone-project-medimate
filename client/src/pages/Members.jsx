import { useState } from 'react';
import { api } from '../api.js';
import useMembers from '../components/useMembers.js';

function MemberCard({ member, reload }) {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState({ text: '', error: false });

  const link = async (e) => {
    e.preventDefault();
    try {
      const r = await api(`/members/${member._id}/caregivers`, { method: 'POST', body: { email } });
      setMsg({ text: r.message, error: false });
      setEmail('');
      reload();
    } catch (ex) {
      setMsg({ text: ex.message, error: true });
    }
  };
  const unlink = async (id) => {
    await api(`/members/${member._id}/caregivers/${id}`, { method: 'DELETE' });
    reload();
  };

  return (
    <div className="card">
      <h3>{member.name} {member.relation && <span className="muted">· {member.relation}</span>} {member.age && <span className="muted">· {member.age} yrs</span>}</h3>
      <div className="chips">
        {member.caregivers?.length ? member.caregivers.map((c) => (
          <span key={c._id} className="chip">👁 {c.name} <button onClick={() => unlink(c._id)} title="Remove">×</button></span>
        )) : <span className="muted">No caregivers linked</span>}
      </div>
      <form className="row" onSubmit={link}>
        <input type="email" placeholder="Caregiver's email (view-only access)" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <button className="btn">Link</button>
      </form>
      {msg.text && <p className={msg.error ? 'error' : 'success'}>{msg.text}</p>}
    </div>
  );
}

export default function Members() {
  const { members, reload } = useMembers();
  const [form, setForm] = useState({ name: '', age: '', relation: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    try {
      await api('/members', { method: 'POST', body: { ...form, age: form.age ? Number(form.age) : undefined } });
      setForm({ name: '', age: '', relation: '' });
      setErr('');
      reload();
    } catch (ex) {
      setErr(ex.message);
    }
  };

  return (
    <>
      <h1>Family members</h1>
      <form className="card row wrap" onSubmit={add}>
        <input placeholder="Name (e.g. Dadi Ji)" value={form.name} onChange={set('name')} required />
        <input type="number" min="0" placeholder="Age" value={form.age} onChange={set('age')} />
        <input placeholder="Relation (e.g. Grandmother)" value={form.relation} onChange={set('relation')} />
        <button className="btn">Add member</button>
        {err && <p className="error">{err}</p>}
      </form>
      <div className="grid">
        {members.map((m) => <MemberCard key={m._id} member={m} reload={reload} />)}
      </div>
    </>
  );
}
