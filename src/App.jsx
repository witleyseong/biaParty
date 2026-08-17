import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Invitation from './pages/Invitation.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import { useAdminAuth } from './lib/useAdminAuth.js';

function AdminRoute() {
  const { user, loading } = useAdminAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner dark" />
        <p>Loading…</p>
      </div>
    );
  }

  return user ? <AdminDashboard /> : <AdminLogin />;
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/invitation" element={<Invitation />} />
        <Route path="/admin" element={<AdminRoute />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
