import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { providerBookings } from '../../api/booking.api';
import { listMySpaces } from '../../api/space.api';
import { errorMessage } from '../../api/axios';
import StatCard from '../../components/common/StatCard';
import StatusPill from '../../components/common/StatusPill';
import Avatar from '../../components/common/Avatar';
import Loader from '../../components/common/Loader';
import { GridIcon, PlusIcon } from '../../components/common/Icons';
import { addDays, formatDate, formatRange, todayStr } from '../../utils/format';

// FR-DB-04
export default function ProviderDashboard() {
  const [bookings, setBookings] = useState([]);
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [spaceId, setSpaceId] = useState('');
  const [range, setRange] = useState('upcoming');

  const load = useCallback(async () => {
    try {
      const [b, s] = await Promise.all([providerBookings({ range: 'upcoming' }), listMySpaces()]);
      setBookings(b);
      setSpaces(s);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [load]);

  const today = todayStr();
  const stats = useMemo(() => {
    const todays = bookings.filter((b) => b.booking_date === today);
    return {
      today: todays.filter((b) => b.status !== 'cancelled').length,
      checkedIn: bookings.filter((b) => b.status === 'checked_in').length,
      upcoming: bookings.filter((b) => b.booking_date <= addDays(today, 7) && b.status === 'confirmed').length,
      noShows: todays.filter((b) => b.status === 'no_show').length,
    };
  }, [bookings, today]);

  const shown = bookings.filter(
    (b) => (!spaceId || b.space_id === Number(spaceId)) && (range === 'upcoming' || b.booking_date === today)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-brand-600">Provider</p>
          <h1 className="text-3xl font-extrabold tracking-tight">Bookings overview</h1>
        </div>
        <Link to="/provider/spaces/new" className="btn btn-primary"><PlusIcon /> Add space</Link>
      </div>

      <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Today's bookings" value={stats.today} hint="not counting cancelled" />
        <StatCard label="Checked in now" value={stats.checkedIn} tone="text-emerald-600" hint={`across ${spaces.length} space${spaces.length === 1 ? '' : 's'}`} />
        <StatCard label="Upcoming (7 days)" value={stats.upcoming} tone="text-brand-600" hint="confirmed bookings" />
        <StatCard label="No-shows today" value={stats.noShows} tone="text-orange-600" hint="seats released automatically" />
      </div>

      <div className="mt-8 grid lg:grid-cols-[1fr_320px] gap-6 items-start">
        <section className="card overflow-hidden">
          <div className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold">Today &amp; upcoming bookings</h2>
            <div className="flex gap-2">
              <select className="field !w-auto !py-2 text-sm" value={spaceId} onChange={(e) => setSpaceId(e.target.value)} aria-label="Space">
                <option value="">All spaces</option>
                {spaces.map((s) => <option key={s.space_id} value={s.space_id}>{s.name}</option>)}
              </select>
              <select className="field !w-auto !py-2 text-sm" value={range} onChange={(e) => setRange(e.target.value)} aria-label="Range">
                <option value="upcoming">Today + upcoming</option>
                <option value="today">Today only</option>
              </select>
            </div>
          </div>
          {loading ? <Loader /> : shown.length === 0 ? (
            <p className="px-6 py-12 text-center text-sm text-muted border-t border-line">No bookings to show.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px]">
                <thead><tr><th className="th">Space</th><th className="th">Seat</th><th className="th">Student</th><th className="th">Date</th><th className="th">Time</th><th className="th">Status</th></tr></thead>
                <tbody>
                  {shown.map((b) => (
                    <tr key={b.booking_id}>
                      <td className="td font-semibold">{b.space_name}</td>
                      <td className="td font-bold text-brand-600">{b.seat_number}</td>
                      <td className="td"><span className="flex items-center gap-2"><Avatar name={b.student_name} size="w-7 h-7 text-[10px]" /> {b.student_name}</span></td>
                      <td className="td text-muted">{formatDate(b.booking_date)}</td>
                      <td className="td text-muted whitespace-nowrap">{formatRange(b.start_time, b.end_time)}</td>
                      <td className="td"><StatusPill status={b.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="space-y-6">
          <section className="card p-6">
            <h2 className="text-lg font-extrabold">Live occupancy</h2>
            <div className="mt-4 space-y-4">
              {spaces.length === 0 && <p className="text-sm text-muted">No spaces yet.</p>}
              {spaces.map((s) => {
                const used = s.seat_count - s.free_now;
                const pct = s.seat_count ? Math.round((used / s.seat_count) * 100) : 0;
                return (
                  <div key={s.space_id}>
                    <div className="flex justify-between gap-3 text-sm">
                      <span className="font-semibold">{s.name}</span>
                      <span className="text-muted whitespace-nowrap">{used}/{s.seat_count} in use</span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden"><div className="h-full rounded-full bg-brand-600" style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </div>
          </section>
          <section className="card p-6">
            <h2 className="text-lg font-extrabold">Quick actions</h2>
            <div className="mt-4 space-y-2">
              <Link to="/provider/spaces" className="flex items-center gap-3 rounded-xl border border-line px-4 py-3 text-sm font-semibold hover:border-brand-100 hover:text-brand-600"><GridIcon /> Manage my spaces</Link>
              <Link to="/provider/spaces/new" className="flex items-center gap-3 rounded-xl border border-line px-4 py-3 text-sm font-semibold hover:border-brand-100 hover:text-brand-600"><PlusIcon /> Add a new space</Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
