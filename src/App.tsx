import { useState } from 'react';
import { Link, Outlet, Route, Routes, useNavigate } from 'react-router-dom';
import { getUser, setToken } from './api';
import type { User } from './api';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import MyTickets from './pages/MyTickets';
import Auth from './pages/Auth';
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import AdminEvents from './pages/admin/AdminEvents';
import AdminSeating from './pages/admin/AdminSeating';
import AdminValidate from './pages/admin/AdminValidate';
import AdminDashboard from './pages/admin/AdminDashboard';
import NotFound from './pages/NotFound';

function CustomerLayout({ user, onLogout }: { user: User | null; onLogout: () => void }) {
  return (
    <>
      <div className="nav">
        <strong style={{ color: '#fff' }}>Ticketing</strong>
        <Link to="/">Events</Link>
        {user && <Link to="/tickets">My tickets</Link>}
        <span className="spacer" />
        {user ? (
          <>
            <span style={{ color: '#fff' }}>{user.email}</span>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                onLogout();
              }}
            >
              Logout
            </a>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
      <div className="container">
        <Outlet />
      </div>
    </>
  );
}

export default function App() {
  const [user, setUser] = useState(getUser());
  const navigate = useNavigate();

  function logout() {
    setToken(null);
    setUser(null);
    navigate('/');
  }

  return (
    <Routes>
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="events" element={<AdminEvents />} />
        <Route path="seating" element={<AdminSeating />} />
        <Route path="validate" element={<AdminValidate />} />
      </Route>
      <Route element={<CustomerLayout user={user} onLogout={logout} />}>
        <Route path="/" element={<Events />} />
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/tickets" element={<MyTickets />} />
        <Route path="/login" element={<Auth mode="login" onAuth={setUser} />} />
        <Route path="/register" element={<Auth mode="register" onAuth={setUser} />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
