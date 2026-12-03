import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api } from '../../api';

type Seat = { id: number; ticket: { id: number } | null };
type Section = { id: number; name: string; price: number; seats: Seat[] };
type EventDetail = { id: number; title: string; ticketTypes: Section[] };
type EventOption = { id: number; title: string };
type Msg = { kind: 'error' | 'success'; text: string } | null;

export default function AdminSeating() {
  const [events, setEvents] = useState<EventOption[]>([]);
  const [eventId, setEventId] = useState('');
  const [detail, setDetail] = useState<EventDetail | null>(null);
  const [msg, setMsg] = useState<Msg>(null);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [rows, setRows] = useState('');
  const [seatsPerRow, setSeatsPerRow] = useState('');

  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');

  useEffect(() => {
    api<EventOption[]>('/events').then((list) => {
      setEvents(list);
      if (list.length > 0) setEventId(String(list[0].id));
    });
  }, []);

  function loadDetail() {
    if (!eventId) return;
    api<EventDetail>(`/events/${eventId}`)
      .then(setDetail)
      .catch((e) => setMsg({ kind: 'error', text: e.message }));
  }
  useEffect(loadDetail, [eventId]);

  async function run(action: () => Promise<string>) {
    setMsg(null);
    try {
      setMsg({ kind: 'success', text: await action() });
      loadDetail();
    } catch (err) {
      setMsg({ kind: 'error', text: err instanceof Error ? err.message : 'Failed' });
    }
  }

  function addSection(e: FormEvent) {
    e.preventDefault();
    run(async () => {
      await api(`/events/${eventId}/ticket-types`, {
        method: 'POST',
        body: JSON.stringify({
          name,
          price: Number(price),
          rows: Number(rows),
          seatsPerRow: Number(seatsPerRow),
        }),
      });
      setName('');
      setPrice('');
      setRows('');
      setSeatsPerRow('');
      return 'Section added';
    });
  }

  function startEdit(s: Section) {
    setEditId(s.id);
    setEditName(s.name);
    setEditPrice(String(s.price));
  }

  function saveEdit(e: FormEvent) {
    e.preventDefault();
    run(async () => {
      await api(`/events/ticket-types/${editId}`, {
        method: 'PATCH',
        body: JSON.stringify({ name: editName, price: Number(editPrice) }),
      });
      setEditId(null);
      return 'Section updated';
    });
  }

  function removeSection(s: Section) {
    if (!window.confirm(`Delete section "${s.name}"?`)) return;
    run(async () => {
      await api(`/events/ticket-types/${s.id}`, { method: 'DELETE' });
      return 'Section deleted';
    });
  }

  return (
    <>
      {msg && <div className={msg.kind}>{msg.text}</div>}

      <div className="box">
        <h2>Seating</h2>
        <label>Event</label>
        <select value={eventId} onChange={(e) => setEventId(e.target.value)}>
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>{ev.title}</option>
          ))}
        </select>
      </div>

      {detail && (
        <div className="box">
          <h2>Sections for {detail.title}</h2>
          <table>
            <thead>
              <tr><th>Section</th><th>Price (KES)</th><th>Seats</th><th>Sold</th><th>Free</th><th></th></tr>
            </thead>
            <tbody>
              {detail.ticketTypes.map((s) => {
                const sold = s.seats.filter((x) => x.ticket).length;
                return (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{s.price}</td>
                    <td>{s.seats.length}</td>
                    <td>{sold}</td>
                    <td>{s.seats.length - sold}</td>
                    <td>
                      <button onClick={() => startEdit(s)}>Edit</button>
                      <button onClick={() => removeSection(s)}>Delete</button>
                    </td>
                  </tr>
                );
              })}
              {detail.ticketTypes.length === 0 && (
                <tr><td colSpan={6}>No sections yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {editId && (
        <div className="box">
          <h2>Edit section #{editId}</h2>
          <form onSubmit={saveEdit}>
            <label>Name</label>
            <input value={editName} onChange={(e) => setEditName(e.target.value)} />
            <label>Price per seat (KES)</label>
            <input type="number" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} />
            <button type="submit">Save</button>{' '}
            <button type="button" onClick={() => setEditId(null)}>Cancel</button>
          </form>
        </div>
      )}

      <div className="box">
        <h2>Add section</h2>
        <form onSubmit={addSection}>
          <label>Name (Regular, VIP...)</label>
          <input value={name} onChange={(e) => setName(e.target.value)} />
          <label>Price per seat (KES)</label>
          <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
          <label>Rows (1-26, labelled A, B, C...)</label>
          <input type="number" value={rows} onChange={(e) => setRows(e.target.value)} />
          <label>Seats per row (1-50)</label>
          <input type="number" value={seatsPerRow} onChange={(e) => setSeatsPerRow(e.target.value)} />
          <button type="submit">Add section</button>
        </form>
      </div>
    </>
  );
}
