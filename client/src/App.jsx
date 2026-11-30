import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Members from './pages/Members.jsx';
import Medicines from './pages/Medicines.jsx';
import CaregiverView from './pages/CaregiverView.jsx';
import Admin from './pages/Admin.jsx';

const home = (role) => (role === 'caregiver' ? '/caregiver' : role === 'admin' ? '/admin' : '/dashboard');

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <p className="center muted">Loading…</p>;

  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Navigate to={user ? home(user.role) : '/login'} replace />} />
          <Route path="/login" element={user ? <Navigate to={home(user.role)} replace /> : <AuthPage mode="login" />} />
          <Route path="/register" element={user ? <Navigate to={home(user.role)} replace /> : <AuthPage mode="register" />} />
          <Route path="/dashboard" element={<ProtectedRoute roles={['patient']}><Dashboard /></ProtectedRoute>} />
          <Route path="/members" element={<ProtectedRoute roles={['patient']}><Members /></ProtectedRoute>} />
          <Route path="/medicines" element={<ProtectedRoute roles={['patient']}><Medicines /></ProtectedRoute>} />
          <Route path="/caregiver" element={<ProtectedRoute roles={['caregiver']}><CaregiverView /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><Admin /></ProtectedRoute>} />
          <Route path="*" element={<p className="center muted">Page not found</p>} />
        </Routes>
      </main>
    </>
  );
}
