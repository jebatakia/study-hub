import { Link } from 'react-router-dom';
import StatusPill from '../common/StatusPill';
import { CalendarIcon, ClockIcon } from '../common/Icons';
import { formatDate, formatRange, formatTime, toDate } from '../../utils/format';

/** Which buttons a booking gets right now (FR-DB-03) */
export function bookingActions(b, now = new Date()) {
  const start = toDate(b.booking_date, b.start_time);
  const openFrom = new Date(start.getTime() - 10 * 60000);
  const openTo = new Date(start.getTime() + 15 * 60000);
  return {
    canCancel: b.status === 'confirmed' && now < start,
    canCheckIn: b.status === 'confirmed' && now >= openFrom && now <= openTo,
    checkInLater: b.status === 'confirmed' && now < openFrom,
    canCheckOut: b.status === 'checked_in',
    openTo,
  };
}

export default function BookingCard({ booking: b, onCancel, onCheckIn, onCheckOut, busy, showActions = true, children }) {
  const a = bookingActions(b);
  return (
    <div className="card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5">
      <div className="w-16 h-16 rounded-2xl bg-brand-50 grid place-items-center shrink-0 text-center">
        <div>
          <p className="text-[10px] font-bold tracking-wider text-brand-600">SEAT</p>
          <p className="text-xl font-extrabold text-brand-700 leading-tight">{b.seat_number}</p>
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Link to={`/spaces/${b.space_id}`} className="font-bold text-lg hover:text-brand-600">{b.space_name}</Link>
          <StatusPill status={b.status} />
        </div>
        <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5"><CalendarIcon /> {formatDate(b.booking_date)}</span>
          <span className="inline-flex items-center gap-1.5"><ClockIcon /> {formatRange(b.start_time, b.end_time)}</span>
        </div>
        {b.status === 'checked_in' && b.checked_in_at && (
          <p className="mt-1.5 text-xs font-semibold text-emerald-700">You checked in at {formatTime(b.checked_in_at.slice(11))}</p>
        )}
        {a.canCheckIn && (
          <p className="mt-1.5 text-xs font-semibold text-emerald-700">Check-in is open now (until {formatTime(`${a.openTo.getHours()}:${a.openTo.getMinutes()}`)})</p>
        )}
        {children}
      </div>
      {showActions && (
        <div className="flex gap-2 sm:justify-end">
          {a.canCancel && <button className="btn btn-danger" disabled={busy} onClick={() => onCancel?.(b)}>Cancel</button>}
          {(a.canCheckIn || a.checkInLater) && (
            <button className="btn btn-primary" disabled={busy || !a.canCheckIn} onClick={() => onCheckIn?.(b)}
              title={a.canCheckIn ? '' : 'Check-in opens 10 minutes before the start time'}>
              Check in
            </button>
          )}
          {a.canCheckOut && <button className="btn btn-primary" disabled={busy} onClick={() => onCheckOut?.(b)}>Check out</button>}
        </div>
      )}
    </div>
  );
}
