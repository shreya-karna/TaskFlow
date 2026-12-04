import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function Auth({ mode, onAuth }) {
  const signup = mode === 'signup';
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (event) => {
    const value = event.target.value;
    setF((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setErr('');
    setBusy(true);
    try {
      onAuth(await api('/auth/' + mode, { method: 'POST', body: f }));
    } catch (error) {
      setErr(error.message || 'Unable to complete the request.');
      setBusy(false);
    }
  };

  return (
    <main className="auth">
      <form onSubmit={submit} className="auth-card">
        <Link to="/" className="logo">TaskFlow</Link>
        <h1>{signup ? 'Create your account' : 'Welcome back'}</h1>
        {signup && (
          <label>
            Name
            <input value={f.name} onChange={set('name')} autoComplete="name" minLength={2} maxLength={60} required />
          </label>
        )}
        <label>
          Email
          <input type="email" value={f.email} onChange={set('email')} autoComplete="email" maxLength={254} required />
        </label>
        <label>
          Password
          <input
            type="password"
            value={f.password}
            onChange={set('password')}
            minLength={signup ? 8 : 1}
            maxLength={128}
            autoComplete={signup ? 'new-password' : 'current-password'}
            required
          />
        </label>
        {err && <p className="error" role="alert">{err}</p>}
        <button className="btn primary" disabled={busy}>
          {busy ? 'Please wait…' : signup ? 'Create account' : 'Log in'}
        </button>
        <p className="muted">
          {signup ? 'Already have an account?' : 'New to TaskFlow?'}{' '}
          <Link to={signup ? '/login' : '/signup'}>{signup ? 'Log in' : 'Create an account'}</Link>
        </p>
      </form>
    </main>
  );
}
