import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '../api';

type Ticket = {
  id: number;
  code: string;
  status: string;
  seat: {
    row: string;
    number: number;
    ticketType: { name: string; event: { title: string; date: string } };
  };
};
type Order = { id: number; total: number; status: string; tickets: Ticket[] };

export default function MyTickets() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState('');

  function load() {
    api<Order[]>('/orders/mine')
      .then(setOrders)
      .catch((e) => setError(e.message));
  }
  useEffect(load, []);

  async function act(orderId: number, action: 'pay' | 'cancel') {
    setError('');
    setBusy(orderId);
    try {
      await api(`/orders/${orderId}/${action}`, { method: 'POST' });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <div className="hero">
        <h1>My tickets</h1>
        <p>Show the QR code at the gate.</p>
      </div>

      {error && <div className="error">{error}</div>}
      {orders.length === 0 && !error && <div className="box">No orders yet.</div>}

      {orders.map((o) => (
        <div className="box" key={o.id}>
          <h2>
            Order #{o.id}{' '}
            <span className={'badge ' + o.status.toLowerCase()}>{o.status}</span> - KES {o.total}
          </h2>

          {o.tickets.map((t) => (
            <div className={'ticket' + (t.status === 'USED' ? ' used' : '')} key={t.id}>
              <div className="main">
                <div className="event">{t.seat.ticketType.event.title}</div>
                <div className="meta">
                  {new Date(t.seat.ticketType.event.date).toLocaleString()}
                </div>
                <div className="seatno">
                  {t.seat.row}
                  {t.seat.number}
                </div>
                <div className="meta">{t.seat.ticketType.name} section</div>
              </div>
              <div className="stub">
                {o.status === 'PAID' ? (
                  t.status === 'USED' ? (
                    <span className="stamp">USED</span>
                  ) : (
                    <>
                      <QRCodeSVG value={t.code} size={120} />
                      <div className="code">{t.code}</div>
                    </>
                  )
                ) : (
                  <span className="meta">
                    {o.status === 'PENDING' ? 'Pay to unlock' : 'Cancelled'}
                  </span>
                )}
              </div>
            </div>
          ))}

          {o.status === 'PENDING' && (
            <>
              <button disabled={busy === o.id} onClick={() => act(o.id, 'pay')}>
                {busy === o.id ? 'Processing...' : 'Pay (demo)'}
              </button>{' '}
              <button disabled={busy === o.id} onClick={() => act(o.id, 'cancel')}>
                Cancel order
              </button>
              <p style={{ fontSize: 13 }}>Demo payment: no real money is taken.</p>
            </>
          )}
          {o.status === 'PAID' && (
            <button className="no-print" onClick={() => window.print()}>
              Print tickets
            </button>
          )}
        </div>
      ))}
    </>
  );
}
