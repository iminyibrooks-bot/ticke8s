import { useEffect, useState } from 'react';
import { api } from '../../api';

type Stats = {
  events: number;
  seats: number;
  seatsTaken: number;
  scanned: number;
  paidOrders: number;
  pendingOrders: number;
  revenue: number;
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');

  function load() {
    api<Stats>('/admin/stats')
      .then(setStats)
      .catch((e) => setError(e.message));
  }
  useEffect(load, []);

  if (!stats) {
    return <div className="box">{error ? <div className="error">{error}</div> : 'Loading...'}</div>;
  }

  const fill = stats.seats > 0 ? Math.round((stats.seatsTaken / stats.seats) * 100) : 0;
  const items = [
    { num: stats.events, label: 'Events' },
    { num: `${stats.seatsTaken} / ${stats.seats}`, label: `Seats taken (${fill}%)` },
    { num: stats.paidOrders, label: 'Paid orders' },
    { num: stats.pendingOrders, label: 'Pending orders' },
    { num: stats.scanned, label: 'Tickets scanned' },
  ];

  return (
    <>
      <div className="hero">
        <h1>Dashboard</h1>
        <p>Where sales stand right now.</p>
      </div>
      <div className="stats">
        {items.map((i) => (
          <div className="stat" key={i.label}>
            <div className="num">{i.num}</div>
            <div className="label">{i.label}</div>
          </div>
        ))}
        <div className="stat accent">
          <div className="num">KES {stats.revenue}</div>
          <div className="label">Demo revenue</div>
        </div>
      </div>
      <button onClick={load}>Refresh</button>
    </>
  );
}
