import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import useMyBookings from './useMyBookings';
import BookingCard from '../../components/booking/BookingCard';
import StatCard from '../../components/common/StatCard';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/Modal';
import { PlusIcon } from '../../components/common/Icons';
import { formatDate, formatRange, formatTime, minutesBetween, todayStr } from '../../utils/format';
import { HistoryList } from './BookingHistory';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

// FR-DB-01, FR-DB-03
export default function StudentDashboard() {
  const { user } = useAuth();
  const { upcoming, history, loading, busyId, cancel, checkIn, checkOut } = useMyBookings();
  const [tab, setTab] = useState('upcoming');
  const [toCancel, setToCancel] = useState(null);

  const stats = useMemo(() => {
    const month = todayStr().slice(0, 7);
    const completed = history.filter((b) => b.status === 'completed');
    const hours = completed
      .filter((b) => b.booking_date.startsWith(month))
      .reduce((n, b) => n + minutesBetween(b.start_time, b.end_time) / 60, 0);
    return {
      completed: completed.length,
      noShows: history.filter((b) => b.status === 'no_show').length,
      hours: Math.round(hours * 10) / 10,
    };
  }, [history]);

  const next = upcoming[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-brand-600">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1 className="text-3xl font-extrabold tracking-tight">{greeting()}, {user.name.split(' ')[0]} 👋</h1>
        </div>
        <Link to="/" className="btn btn-primary"><PlusIcon /> Book a seat</Link>
      </div>

      <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Upcoming" value={upcoming.length}
          hint={next ? `next: ${formatDate(next.booking_date)} at ${formatTime(next.start_time)}` : 'no bookings yet'} />
        <StatCard label="Hours this month" value={stats.hours} tone="text-brand-600" hint="completed sessions" />
        <StatCard label="Completed" value={stats.completed} tone="text-emerald-600" hint="bookings in total" />
        <StatCard label="No-shows" value={stats.noShows} tone="text-orange-600" hint="keep it at zero!" />
      </div>

      <div className="mt-10 flex items-center justify-between gap-4">
        <h2 className="text-xl font-extrabold">{tab === 'upcoming' ? 'Upcoming bookings' : 'Booking history'}</h2>
        <div className="flex gap-1 p-1 rounded-xl bg-slate-100" role="tablist">
          <button className="tab-btn" role="tab" aria-selected={tab === 'upcoming'} onClick={() => setTab('upcoming')}>Upcoming</button>
          <button className="tab-btn" role="tab" aria-selected={tab === 'history'} onClick={() => setTab('history')}>History</button>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {loading ? (
          <Loader />
        ) : tab === 'history' ? (
          <HistoryList bookings={history} />
        ) : upcoming.length === 0 ? (
          <EmptyState title="No upcoming bookings" text="Find a study space and book your first seat." action={<Link to="/" className="btn btn-primary">Find a space</Link>} />
        ) : (
          upcoming.map((b) => (
            <BookingCard key={b.booking_id} booking={b} busy={busyId === b.booking_id}
              onCancel={setToCancel} onCheckIn={checkIn} onCheckOut={checkOut} />
          ))
        )}
      </div>

      <ConfirmDialog
        open={!!toCancel}
        title="Cancel this booking?"
        message={toCancel && `${toCancel.space_name}, seat ${toCancel.seat_number}, ${formatDate(toCancel.booking_date)} ${formatRange(toCancel.start_time, toCancel.end_time)}. The seat will be freed for other students.`}
        confirmText="Yes, cancel"
        danger
        busy={busyId === toCancel?.booking_id}
        onClose={() => setToCancel(null)}
        onConfirm={async () => { await cancel(toCancel); setToCancel(null); }}
      />
    </div>
  );
}
