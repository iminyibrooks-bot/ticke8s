import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container">
      <div className="box" style={{ textAlign: 'center', padding: 48 }}>
        <div style={{ fontFamily: 'var(--serif)', fontSize: 64 }}>404</div>
        <p>This page is off the pitch.</p>
        <Link className="btn-link" to="/">
          Back to events
        </Link>
      </div>
    </div>
  );
}
