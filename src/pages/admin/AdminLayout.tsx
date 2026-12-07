import { Link, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { getUser, setToken } from '../../api';

export default function AdminLayout() {
  const user = getUser();
  const navigate = useNavigate();

  if (!user || user.role !== 'ADMIN') {
    return <Navigate to="/admin/login" replace />;
  }

  function logout() {
    setToken(null);
    navigate('/admin/login');
  }

  return (
    <>
      <div className="nav admin">
        <strong style={{ color: '#fff' }}>Admin Panel</strong>
        <Link to="/admin">Dashboard</Link>
        <Link to="/admin/events">Events</Link>
        <Link to="/admin/seating">Seating</Link>
        <Link to="/admin/validate">Validate tickets</Link>
        <span className="spacer" />
        <span style={{ color: '#fff' }}>{user.email}</span>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            logout();
          }}
        >
          Logout
        </a>
      </div>
      <div className="container">
        <Outlet />
      </div>
    </>
  );
}
