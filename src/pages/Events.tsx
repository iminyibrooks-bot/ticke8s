import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

type Section = { id: number; name: string; price: number };
type EventItem = {
  id: number;
  title: string;
  venue: string;
  date: string;
  ticketTypes: Section[];
};

export default function Events() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    api<EventItem[]>('/events')
      .then(setEvents)
      .catch((e) => setError(e.message))
      .finally(() => setLoaded(true));
  }, []);

  return (
    <>
      <div className="hero hero-home">
        <h1>Upcoming events</h1>
        <p>Choose your match, choose your seat.</p>
      </div>

      {error && <div className="error">{error}</div>}
      {loaded && !error && events.length === 0 && (
        <div className="box">No events yet. Check back soon.</div>
      )}

      {events.map((ev) => {
        const d = new Date(ev.date);
        const from =
          ev.ticketTypes.length > 0
            ? Math.min(...ev.ticketTypes.map((t) => t.price))
            : null;
        return (
          <div className="event-card" key={ev.id}>
            <div className="date-block">
              <div className="day">{d.getDate()}</div>
              <div className="mon">{d.toLocaleString('en-GB', { month: 'short' })}</div>
            </div>
            <div className="info">
              <h3>{ev.title}</h3>
              <div className="meta">
                {ev.venue} - {d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
              <div className="meta">
                {from !== null ? `From KES ${from}` : 'Seating not open yet'}
              </div>
            </div>
            <div className="action">
              <Link className="btn-link" to={`/events/${ev.id}`}>
                Select seats
              </Link>
            </div>
          </div>
        );
      })}
    </>
  );
}
