import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, getUser } from '../api';

type Seat = { id: number; row: string; number: number; ticket: { id: number } | null };
type Section = { id: number; name: string; price: number; seats: Seat[] };
type EventItem = {
  id: number;
  title: string;
  venue: string;
  description: string | null;
  date: string;
  ticketTypes: Section[];
};

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = getUser();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [error, setError] = useState('');

  function load() {
    api<EventItem>(`/events/${id}`)
      .then(setEvent)
      .catch((e) => setError(e.message));
  }
  useEffect(load, [id]);

  function toggle(seatId: number) {
    setSelected((prev) =>
      prev.includes(seatId)
        ? prev.filter((s) => s !== seatId)
        : prev.length >= 10
          ? prev
          : [...prev, seatId],
    );
  }

  async function reserve() {
    setError('');
    try {
      await api('/orders', {
        method: 'POST',
        body: JSON.stringify({ seatIds: selected }),
      });
      navigate('/tickets');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reservation failed');
      setSelected([]);
      load();
    }
  }

  if (!event) {
    return <div className="box">{error ? <div className="error">{error}</div> : 'Loading...'}</div>;
  }

  const total = event.ticketTypes.reduce(
    (sum, t) => sum + t.price * t.seats.filter((s) => selected.includes(s.id)).length,
    0,
  );
  const labels = event.ticketTypes.flatMap((t) =>
    t.seats
      .filter((s) => selected.includes(s.id))
      .map((s) => `${t.name} ${s.row}${s.number}`),
  );

  return (
    <>
      <div className="hero">
        <h1>{event.title}</h1>
        <p>
          {event.venue} - {new Date(event.date).toLocaleString()}
        </p>
      </div>

      {event.description && <div className="box">{event.description}</div>}
      {error && <div className="error">{error}</div>}

      <div className="box">
        <h2>Choose your seats</h2>
        <div className="pitch">Pitch</div>
        {event.ticketTypes.length === 0 && <p>Seating is not open yet.</p>}
        {event.ticketTypes.map((section) => {
          const rows = new Map<string, Seat[]>();
          section.seats.forEach((s) => rows.set(s.row, [...(rows.get(s.row) ?? []), s]));
          return (
            <div key={section.id}>
              <h3 style={{ margin: '18px 0 8px' }}>
                {section.name} - KES {section.price} per seat
              </h3>
              <div className="seat-grid">
                {[...rows.entries()].map(([row, seats]) => (
                  <div className="seat-row" key={row}>
                    <span className="row-label">{row}</span>
                    {seats.map((s) => {
                      const taken = s.ticket !== null;
                      const checked = selected.includes(s.id);
                      return (
                        <label
                          key={s.id}
                          className={'seat' + (taken ? ' taken' : '') + (checked ? ' selected' : '')}
                        >
                          <input
                            type="checkbox"
                            disabled={taken}
                            checked={checked}
                            onChange={() => toggle(s.id)}
                          />
                          {s.number}
                        </label>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        <div className="legend">
          <span><i className="swatch" /> Free</span>
          <span><i className="swatch sel" /> Yours</span>
          <span><i className="swatch tkn" /> Taken</span>
        </div>
      </div>

      <div className="box">
        <h2>Your seats</h2>
        {labels.length === 0 ? (
          <p>None selected yet. You can pick up to 10.</p>
        ) : (
          <div className="summary">{labels.join(', ')}</div>
        )}
        {user ? (
          <>
            <p>
              Total: <strong>KES {total}</strong>
            </p>
            <button disabled={selected.length === 0} onClick={reserve}>
              Reserve seats
            </button>
          </>
        ) : (
          <p>
            <Link to="/login">Login</Link> to pick seats.
          </p>
        )}
      </div>
    </>
  );
}
