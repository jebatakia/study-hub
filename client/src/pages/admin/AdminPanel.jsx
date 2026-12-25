import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import * as adminApi from '../../api/admin.api';
import { deleteReview, deleteSpace, listSpaces } from '../../api/space.api';
import { errorMessage } from '../../api/axios';
import useAuth from '../../hooks/useAuth';
import StatCard from '../../components/common/StatCard';
import Loader from '../../components/common/Loader';
import StarRating from '../../components/review/StarRating';
import { ConfirmDialog } from '../../components/common/Modal';
import { formatMonthYear, money, timeAgo } from '../../utils/format';

const ROLE_LABEL = { student: 'Student', provider: 'Provider', admin: 'Admin' };

// FR-UM-07, FR-SP-06, FR-RV-05, FR-DB-05
export default function AdminPanel() {
  const { user: me } = useAuth();
  const [tab, setTab] = useState('users');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [spaces, setSpaces] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [confirm, setConfirm] = useState(null); // { title, message, action }
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [s, u, sp, r] = await Promise.all([adminApi.getStats(), adminApi.listUsers(), listSpaces(), adminApi.listAllReviews()]);
      setStats(s); setUsers(u); setSpaces(sp); setReviews(r);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const filteredUsers = useMemo(() => users.filter((u) =>
    (!role || u.role === role) && (!q || `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()))), [users, q, role]);
  const filteredSpaces = spaces.filter((s) => !q || `${s.name} ${s.location} ${s.owner_name}`.toLowerCase().includes(q.toLowerCase()));
  const filteredReviews = reviews.filter((r) => !q || `${r.user_name} ${r.space_name} ${r.comment || ''}`.toLowerCase().includes(q.toLowerCase()));

  const runConfirm = async () => {
    setBusy(true);
    try {
      await confirm.action();
      toast.success(confirm.done);
      setConfirm(null);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const toggleUser = async (u) => {
    if (u.is_active) {
      setConfirm({ title: `Deactivate ${u.name}?`, message: 'They will not be able to log in until you reactivate the account.',
        confirmText: 'Deactivate', done: 'User deactivated', action: () => adminApi.deactivateUser(u.user_id) });
    } else {
      try {
        await adminApi.activateUser(u.user_id);
        toast.success('User reactivated');
        load();
      } catch (err) {
        toast.error(errorMessage(err));
      }
    }
  };

  if (loading) return <Loader full />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <p className="text-sm font-semibold text-rose-600">Admin</p>
      <h1 className="text-3xl font-extrabold tracking-tight">Admin panel</h1>

      {stats && (
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Users" value={stats.users.toLocaleString()} hint={`${stats.students} students · ${stats.providers} providers`} />
          <StatCard label="Spaces" value={stats.spaces} tone="text-brand-600" hint="listed study spaces" />
          <StatCard label="Seats" value={stats.seats.toLocaleString()} hint="across all spaces" />
          <StatCard label="Bookings today" value={stats.bookings_today} tone="text-emerald-600" hint="not counting cancelled" />
        </div>
      )}

      <div className="mt-10 flex gap-1 p-1 rounded-xl bg-slate-100 w-fit" role="tablist">
        {[['users', 'Users'], ['spaces', 'Spaces'], ['reviews', 'Reviews']].map(([v, label]) => (
          <button key={v} className="tab-btn" role="tab" aria-selected={tab === v} onClick={() => { setTab(v); setQ(''); }}>{label}</button>
        ))}
      </div>

      <section className="card mt-5 overflow-hidden">
        <div className="px-6 py-4 flex flex-col sm:flex-row justify-between gap-3">
          <input className="field sm:max-w-xs" placeholder={`Search ${tab}…`} value={q} onChange={(e) => setQ(e.target.value)} />
          {tab === 'users' && (
            <select className="field !w-auto" value={role} onChange={(e) => setRole(e.target.value)} aria-label="Role">
              <option value="">All roles</option><option value="student">Students</option><option value="provider">Providers</option><option value="admin">Admins</option>
            </select>
          )}
        </div>
        <div className="overflow-x-auto">
          {tab === 'users' && (
            <table className="w-full min-w-[720px]">
              <thead><tr><th className="th">User</th><th className="th">Role</th><th className="th">Status</th><th className="th">Joined</th><th className="th" /></tr></thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.user_id}>
                    <td className="td"><p className="font-semibold">{u.name}</p><p className="text-xs text-muted">{u.email}</p></td>
                    <td className="td"><span className={`pill ${u.role}`}>{ROLE_LABEL[u.role]}</span></td>
                    <td className="td"><span className={`pill ${u.is_active ? 'active' : 'inactive'}`}>{u.is_active ? 'Active' : 'Inactive'}</span></td>
                    <td className="td text-muted">{formatMonthYear(u.created_at)}</td>
                    <td className="td text-right">
                      {u.user_id !== me.user_id && (
                        <button className={`btn !py-1.5 ${u.is_active ? 'btn-danger' : 'btn-outline'}`} onClick={() => toggleUser(u)}>
                          {u.is_active ? 'Deactivate' : 'Reactivate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === 'spaces' && (
            <table className="w-full min-w-[720px]">
              <thead><tr><th className="th">Space</th><th className="th">Provider</th><th className="th">Seats</th><th className="th">Rating</th><th className="th">Price</th><th className="th" /></tr></thead>
              <tbody>
                {filteredSpaces.map((s) => (
                  <tr key={s.space_id}>
                    <td className="td"><Link to={`/spaces/${s.space_id}`} className="font-semibold hover:text-brand-600">{s.name}</Link><p className="text-xs text-muted">{s.location}</p></td>
                    <td className="td">{s.owner_name}</td>
                    <td className="td">{s.seat_count}</td>
                    <td className="td">{s.review_count ? `${s.avg_rating.toFixed(1)} ★ (${s.review_count})` : '—'}</td>
                    <td className="td">{money(s.price_per_hour)}/hr</td>
                    <td className="td text-right">
                      <button className="btn btn-danger !py-1.5" onClick={() => setConfirm({ title: `Remove ${s.name}?`,
                        message: 'Its seats, bookings and reviews will be deleted. This cannot be undone.', confirmText: 'Remove space',
                        done: 'Space removed', action: () => deleteSpace(s.space_id) })}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === 'reviews' && (
            <table className="w-full min-w-[720px]">
              <thead><tr><th className="th">Review</th><th className="th">Space</th><th className="th">Rating</th><th className="th">Posted</th><th className="th" /></tr></thead>
              <tbody>
                {filteredReviews.map((r) => (
                  <tr key={r.review_id}>
                    <td className="td max-w-md"><p className="font-semibold">{r.user_name}</p><p className="text-sm text-muted">{r.comment || <i>No comment</i>}</p></td>
                    <td className="td">{r.space_name}</td>
                    <td className="td"><StarRating value={r.rating} /></td>
                    <td className="td text-muted">{timeAgo(r.created_at)}</td>
                    <td className="td text-right">
                      <button className="btn btn-danger !py-1.5" onClick={() => setConfirm({ title: 'Delete this review?',
                        message: 'Use this for abusive or fake reviews. This cannot be undone.', confirmText: 'Delete review',
                        done: 'Review deleted', action: () => deleteReview(r.review_id) })}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {((tab === 'users' && !filteredUsers.length) || (tab === 'spaces' && !filteredSpaces.length) || (tab === 'reviews' && !filteredReviews.length)) && (
            <p className="px-6 py-10 text-center text-sm text-muted border-t border-line">Nothing found.</p>
          )}
        </div>
      </section>

      <ConfirmDialog open={!!confirm} title={confirm?.title} message={confirm?.message} confirmText={confirm?.confirmText} danger busy={busy}
        onConfirm={runConfirm} onClose={() => setConfirm(null)} />
    </div>
  );
}
