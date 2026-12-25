import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthShell from './AuthShell';
import useAuth from '../hooks/useAuth';
import { errorMessage } from '../api/axios';
import { homeFor } from '../components/layout/ProtectedRoute';
import { AlertIcon } from '../components/common/Icons';

const ROLES = [
  { value: 'student', title: 'Student', text: 'Find and book study seats' },
  { value: 'provider', title: 'Provider', text: 'List my study space and seats' },
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'student' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    if (form.password !== form.confirm) return setError('Passwords do not match');
    setBusy(true);
    setError('');
    try {
      const user = await register({ name: form.name.trim(), email: form.email.trim(), password: form.password, role: form.role });
      toast.success('Account created!');
      navigate(homeFor(user.role), { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Registration failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="It takes less than a minute.">
      {error && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertIcon /> {error}
        </div>
      )}
      <form onSubmit={submit} className="space-y-4">
        <div>
          <span className="label">I am a</span>
          <div className="grid grid-cols-2 gap-3">
            {ROLES.map((r) => (
              <label key={r.value} className={`cursor-pointer rounded-xl border p-3 transition ${form.role === r.value ? 'border-brand-600 bg-brand-50' : 'border-line bg-white'}`}>
                <input type="radio" name="role" value={r.value} className="sr-only" checked={form.role === r.value} onChange={set('role')} />
                <span className={`block text-sm font-bold ${form.role === r.value ? 'text-brand-700' : ''}`}>{r.title}</span>
                <span className="block text-xs text-muted">{r.text}</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" required minLength={2} maxLength={60} className="field" placeholder="Rafi Ahmed" value={form.name} onChange={set('name')} />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required className="field" placeholder="you@example.com" value={form.email} onChange={set('email')} />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" required className="field" placeholder="At least 6 characters" value={form.password} onChange={set('password')} />
          </div>
          <div>
            <label className="label" htmlFor="confirm">Confirm password</label>
            <input id="confirm" type="password" required className="field" value={form.confirm} onChange={set('confirm')} />
          </div>
        </div>
        <button className="btn btn-primary w-full !py-3.5 text-base" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account? <Link to="/login" className="font-semibold text-brand-600">Log in</Link>
      </p>
    </AuthShell>
  );
}
