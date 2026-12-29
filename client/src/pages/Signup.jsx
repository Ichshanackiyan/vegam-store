import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '', city: '', pin: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    if (form.phone && !/^[6-9]\d{9}$/.test(form.phone.replace(/\s/g, ''))) return setError('Enter a valid 10-digit Indian mobile number.');
    if (form.pin && !/^\d{6}$/.test(form.pin)) return setError('PIN code must be 6 digits.');
    setBusy(true);
    try {
      await signup({ ...form, email: form.email.trim() });
      navigate(from, { replace: true });
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <main className="section page auth-page">
      <form className="auth-card wide" onSubmit={submit}>
        <p className="eyebrow dark">JOIN VEGAM</p>
        <h1>SIGN UP</h1>
        <p className="muted">Your details are saved to your account so checkout is one tap next time.</p>
        <label>Full name<input required value={form.name} onChange={set('name')} placeholder="Ichshanackiyan R" autoComplete="name" /></label>
        <div className="two-col">
          <label>Email<input required type="email" value={form.email} onChange={set('email')} placeholder="you@email.com" autoComplete="email" /></label>
          <label>Mobile number<input value={form.phone} onChange={set('phone')} placeholder="9876543210" inputMode="numeric" autoComplete="tel" /></label>
        </div>
        <label>Password<input required type="password" value={form.password} onChange={set('password')} placeholder="Minimum 6 characters" autoComplete="new-password" /></label>
        <label>Address<input value={form.address} onChange={set('address')} placeholder="Flat, street, area" autoComplete="street-address" /></label>
        <div className="two-col">
          <label>City<input value={form.city} onChange={set('city')} placeholder="Chennai" /></label>
          <label>PIN code<input value={form.pin} onChange={set('pin')} placeholder="600001" inputMode="numeric" maxLength={6} /></label>
        </div>
        {error && <p className="error">{error}</p>}
        <button className="btn big-btn full" disabled={busy}>{busy ? 'Creating account…' : 'Create Account →'}</button>
        <p className="muted center">Already have an account? <Link to="/login" state={{ from }} className="auth-link">Login</Link></p>
      </form>
    </main>
  );
}
