import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { api } from '../../api';

type Scanned = {
  code: string;
  status: string;
  seat: {
    row: string;
    number: number;
    ticketType: { name: string; event: { title: string } };
  };
};

export default function AdminValidate() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState<Scanned | null>(null);
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);

  async function validate(raw: string) {
    setError('');
    setResult(null);
    try {
      const ticket = await api<Scanned>('/tickets/validate', {
        method: 'POST',
        body: JSON.stringify({ code: raw.trim() }),
      });
      setResult(ticket);
      setCode('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Scan failed');
    }
  }

  useEffect(() => {
    if (!scanning) return;
    const scanner = new Html5Qrcode('reader');
    let handled = false;
    scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 220 },
        (text) => {
          if (handled) return;
          handled = true;
          setScanning(false);
          validate(text);
        },
        () => {},
      )
      .catch(() => {
        setError('Could not open the camera. Allow camera access, or type the code instead.');
        setScanning(false);
      });
    return () => {
      scanner.stop().then(() => scanner.clear()).catch(() => {});
    };
  }, [scanning]);

  function manual(e: FormEvent) {
    e.preventDefault();
    validate(code);
  }

  return (
    <>
      {error && <div className="error">{error}</div>}
      {result && (
        <div className="success">
          VALID - {result.seat.ticketType.event.title}, {result.seat.ticketType.name}, seat{' '}
          {result.seat.row}
          {result.seat.number}. Marked as used.
        </div>
      )}

      <div className="box">
        <h2>Scan with camera</h2>
        <button
          disabled={scanning}
          onClick={() => {
            setError('');
            setResult(null);
            setScanning(true);
          }}
        >
          Start camera
        </button>{' '}
        {scanning && <button onClick={() => setScanning(false)}>Stop camera</button>}
        {scanning && (
          <div
            id="reader"
            style={{ width: 300, maxWidth: '100%', marginTop: 12, border: '1px solid #111' }}
          />
        )}
      </div>

      <div className="box">
        <h2>Or type the code</h2>
        <form onSubmit={manual}>
          <label>Ticket code</label>
          <input value={code} onChange={(e) => setCode(e.target.value)} />
          <button type="submit">Validate</button>
        </form>
      </div>
    </>
  );
}
