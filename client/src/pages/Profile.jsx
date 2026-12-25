import { useState } from 'react';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import { updateMe } from '../api/auth.api';
import { errorMessage } from '../api/axios';
import Avatar from '../components/common/Avatar';
import { formatMonthYear } from '../utils/format';

const ROLE_LABEL = { student: 'Student', provider: 'Provider', admin: 'Admin' };

// FR-UM-06
export default function Profile() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user.name);
  const [pw, setPw] = useState({ current_password: '', new_password: '', confirm: '' });
  const [busy, setBusy] = useState('');

  const saveName = async (e) => {
    e.preventDefault();
    setBusy('name');
    try {
      const res = await updateMe({ name: name.trim() });
      setUser(res.user);
      toast.success('Name updated');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy('');
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (pw.new_password !== pw.confirm) return toast.error('New passwords do not match');
    setBusy('pw');
    try {
      await updateMe({ current_password: pw.current_password, new_password: pw.new_password });
      setPw({ current_password: '', new_password: '', confirm: '' });
      toast.success('Password changed');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">Profile</h1>
      <p className="text-muted mt-1">Manage your name and password.</p>

      <div className="card p-6 mt-8 flex items-center gap-4">
        <Avatar name={user.name} size="w-16 h-16 text-lg" />
        <div>
          <p className="text-lg font-bold">{user.name}</p>
          <p className="text-sm text-muted">{user.email}</p>
          <p className="mt-1 flex gap-2 items-center text-xs text-muted">
            <span className={`pill ${user.role}`}>{ROLE_LABEL[user.role]}</span> Member since {formatMonthYear(user.created_at)}
          </p>
        </div>
      </div>

      <form onSubmit={saveName} className="card p-6 mt-6">
        <h2 className="font-extrabold">Personal details</h2>
        <div className="mt-4 grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="pname">Full name</label>
            <input id="pname" className="field" required minLength={2} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="pemail">Email</label>
            <input id="pemail" className="field" value={user.email} disabled />
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button className="btn btn-primary" disabled={busy === 'name' || name.trim() === user.name}>{busy === 'name' ? 'Saving…' : 'Save changes'}</button>
        </div>
      </form>

      <form onSubmit={savePassword} className="card p-6 mt-6">
        <h2 className="font-extrabold">Change password</h2>
        <div className="mt-4 grid sm:grid-cols-3 gap-4">
          <div>
            <label className="label" htmlFor="cur">Current password</label>
            <input id="cur" type="password" className="field" required value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="new">New password</label>
            <input id="new" type="password" className="field" required minLength={6} value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="conf">Confirm new</label>
            <input id="conf" type="password" className="field" required value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button className="btn btn-primary" disabled={busy === 'pw'}>{busy === 'pw' ? 'Saving…' : 'Update password'}</button>
        </div>
      </form>
    </div>
  );
}
