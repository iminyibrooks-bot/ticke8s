import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, getUser, setToken } from '../api';
import type { User } from '../api';

export default function Auth({
  mode,
  onAuth,
}: {
  mode: 'login' | 'register';
  onAuth: (u: User | null) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const body = mode === 'register' ? { name, email, password } : { email, password };
      const res = await api<{ access_token: string }>(`/auth/${mode}`, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      setToken(res.access_token);
      onAuth(getUser());
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    }
  }

  return (
    <div className="box" style={{ maxWidth: 400 }}>
      <h2>{mode === 'login' ? 'Login' : 'Register'}</h2>
      {error && <div className="error">{error}</div>}
      <form onSubmit={submit}>
        {mode === 'register' && (
          <>
            <label>Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </>
        )}
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit">{mode === 'login' ? 'Login' : 'Create account'}</button>
      </form>
    </div>
  );
}
