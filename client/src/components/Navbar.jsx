import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="nav">
      <Link to="/" className="brand">💊 MediMate</Link>
      <nav>
        {user?.role === 'patient' && (
          <>
            <NavLink to="/dashboard">Today</NavLink>
            <NavLink to="/members">Family</NavLink>
            <NavLink to="/medicines">Medicines</NavLink>
          </>
        )}
        {user?.role === 'caregiver' && <NavLink to="/caregiver">Patients</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
      </nav>
      <div className="nav-right">
        {user ? (
          <>
            <span className="muted">{user.name} <span className={`badge ${user.role}`}>{user.role}</span></span>
            <button className="btn ghost" onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </div>
    </header>
  );
}
