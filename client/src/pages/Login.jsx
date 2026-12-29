import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const user = await login(form.email.trim(), form.password);
      navigate(user.role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <main className="section page auth-page">
      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow dark">VEGAM ACCOUNT</p>
        <h1>LOGIN</h1>
        <p className="muted">Log in to place orders, track deliveries and write reviews.</p>
        <label>Email<input required type="email" value={form.email} onChange={set('email')} placeholder="you@email.com" autoComplete="email" /></label>
        <label>Password<input required type="password" value={form.password} onChange={set('password')} placeholder="Your password" autoComplete="current-password" /></label>
        {error && <p className="error">{error}</p>}
        <button className="btn big-btn full" disabled={busy}>{busy ? 'Logging in…' : 'Login →'}</button>
        <p className="muted center">New to VEGAM? <Link to="/signup" state={{ from }} className="auth-link">Create an account</Link></p>
        <div className="demo-box">
          <strong>Demo accounts</strong>
          <span>Customer: demo@vegam.in / demo1234</span>
          <span>Admin: admin@vegam.in / admin1234</span>
        </div>
      </form>
    </main>
  );
}
