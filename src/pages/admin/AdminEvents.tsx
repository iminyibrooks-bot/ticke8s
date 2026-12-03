import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api } from '../../api';

type EventItem = {
  id: number;
  title: string;
  venue: string;
  description: string | null;
  date: string;
};
type Msg = { kind: 'error' | 'success'; text: string } | null;

function toLocalInput(iso: string) {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export default function AdminEvents() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [venue, setVenue] = useState('');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [msg, setMsg] = useState<Msg>(null);

  function load() {
    api<EventItem[]>('/events')
      .then(setEvents)
      .catch((e) => setMsg({ kind: 'error', text: e.message }));
  }
  useEffect(load, []);

  function reset() {
    setEditingId(null);
    setTitle('');
    setVenue('');
    setDate('');
    setDescription('');
  }

  function edit(ev: EventItem) {
    setEditingId(ev.id);
    setTitle(ev.title);
    setVenue(ev.venue);
    setDate(toLocalInput(ev.date));
    setDescription(ev.description ?? '');
    window.scrollTo(0, 0);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!date) {
      setMsg({ kind: 'error', text: 'Pick a date and time' });
      return;
    }
    try {
      const body = JSON.stringify({
        title,
        venue,
        description: description || undefined,
        date: new Date(date).toISOString(),
      });
      if (editingId) {
        await api(`/events/${editingId}`, { method: 'PATCH', body });
      } else {
        await api('/events', { method: 'POST', body });
      }
      setMsg({ kind: 'success', text: editingId ? 'Event updated' : 'Event created' });
      reset();
      load();
    } catch (err) {
      setMsg({ kind: 'error', text: err instanceof Error ? err.message : 'Failed' });
    }
  }

  async function remove(ev: EventItem) {
    if (!window.confirm(`Delete "${ev.title}"?`)) return;
    setMsg(null);
    try {
      await api(`/events/${ev.id}`, { method: 'DELETE' });
      setMsg({ kind: 'success', text: 'Event deleted' });
      load();
    } catch (err) {
      setMsg({ kind: 'error', text: err instanceof Error ? err.message : 'Failed' });
    }
  }

  return (
    <>
      {msg && <div className={msg.kind}>{msg.text}</div>}

      <div className="box">
        <h2>{editingId ? `Edit event #${editingId}` : 'Create event'}</h2>
        <form onSubmit={submit}>
          <label>Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
          <label>Venue</label>
          <input value={venue} onChange={(e) => setVenue(e.target.value)} />
          <label>Date and time</label>
          <input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} />
          <label>Description (optional)</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
          <button type="submit">{editingId ? 'Save changes' : 'Create event'}</button>{' '}
          {editingId && (
            <button type="button" onClick={reset}>
              Cancel
            </button>
          )}
        </form>
      </div>

      <div className="box">
        <h2>All events</h2>
        <table>
          <thead>
            <tr><th>Id</th><th>Title</th><th>Venue</th><th>Date</th><th></th></tr>
          </thead>
          <tbody>
            {events.map((ev) => (
              <tr key={ev.id}>
                <td>{ev.id}</td>
                <td>{ev.title}</td>
                <td>{ev.venue}</td>
                <td>{new Date(ev.date).toLocaleString()}</td>
                <td>
                  <button onClick={() => edit(ev)}>Edit</button>
                  <button onClick={() => remove(ev)}>Delete</button>
                </td>
              </tr>
            ))}
            {events.length === 0 && (
              <tr><td colSpan={5}>No events yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
