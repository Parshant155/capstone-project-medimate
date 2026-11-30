import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'patient' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form);
      navigate('/');
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth card">
      <h1>{isLogin ? 'Welcome back' : 'Create your account'}</h1>
      <p className="muted">Never miss a dose for the people you love.</p>
      <form onSubmit={submit}>
        {!isLogin && <input placeholder="Full name" value={form.name} onChange={set('name')} required />}
        <input type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
        <input type="password" placeholder="Password (min 6 chars)" value={form.password} onChange={set('password')} required />
        {!isLogin && (
          <select value={form.role} onChange={set('role')}>
            <option value="patient">I manage medicines (Patient / Family head)</option>
            <option value="caregiver">I am a caregiver (relative – view only)</option>
          </select>
        )}
        {err && <p className="error">{err}</p>}
        <button className="btn block" disabled={busy}>{busy ? 'Please wait…' : isLogin ? 'Login' : 'Register'}</button>
      </form>
      <p className="muted center">
        {isLogin ? <>New here? <Link to="/register">Register</Link></> : <>Already registered? <Link to="/login">Login</Link></>}
      </p>
    </div>
  );
}
