import { useState } from 'react';
import { Link } from 'react-router-dom';
import useMyBookings from './useMyBookings';
import BookingCard from '../../components/booking/BookingCard';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

const FILTERS = [
  ['all', 'All'],
  ['completed', 'Completed'],
  ['cancelled', 'Cancelled'],
  ['no_show', 'No-show'],
];

export function HistoryList({ bookings }) {
  if (!bookings.length) return <EmptyState title="No past bookings yet" text="Completed, cancelled and no-show bookings appear here." />;
  return bookings.map((b) => (
    <BookingCard key={b.booking_id} booking={b} showActions={false}>
      {b.status === 'completed' && (
        <Link to={`/spaces/${b.space_id}#reviews`} className="mt-2 inline-block text-xs font-semibold text-brand-600 hover:underline">
          Rate this space →
        </Link>
      )}
    </BookingCard>
  ));
}

// FR-DB-02
export default function BookingHistory() {
  const { history, loading } = useMyBookings();
  const [filter, setFilter] = useState('all');
  const shown = filter === 'all' ? history : history.filter((b) => b.status === filter);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">Booking history</h1>
      <p className="text-muted mt-1">{history.length} past booking{history.length === 1 ? '' : 's'}</p>
      <div className="mt-6 flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100 w-fit" role="tablist">
        {FILTERS.map(([v, label]) => (
          <button key={v} className="tab-btn" role="tab" aria-selected={filter === v} onClick={() => setFilter(v)}>
            {label} <span className="text-xs text-muted">({v === 'all' ? history.length : history.filter((b) => b.status === v).length})</span>
          </button>
        ))}
      </div>
      <div className="mt-6 space-y-4">{loading ? <Loader /> : <HistoryList bookings={shown} />}</div>
    </div>
  );
}
