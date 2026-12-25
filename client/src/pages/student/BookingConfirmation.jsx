import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getBooking } from '../../api/booking.api';
import { errorMessage } from '../../api/axios';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import StatusPill from '../../components/common/StatusPill';
import { CheckIcon, ClockIcon } from '../../components/common/Icons';
import { formatTime, money, minutesBetween, toDate } from '../../utils/format';

// FR-BK-11
export default function BookingConfirmation() {
  const { id } = useParams();
  const [b, setB] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getBooking(id).then(setB).catch((err) => setError(errorMessage(err)));
  }, [id]);

  if (error) return <div className="max-w-xl mx-auto px-4 py-16"><EmptyState title="Booking not found" text={error} /></div>;
  if (!b) return <Loader full />;

  const start = toDate(b.booking_date, b.start_time);
  const t = (d) => formatTime(`${d.getHours()}:${d.getMinutes()}`);
  const total = (b.price_per_hour * minutesBetween(b.start_time, b.end_time)) / 60;

  return (
    <div className="max-w-xl mx-auto px-4 py-14">
      <div className="card overflow-hidden shadow-xl shadow-slate-200/60">
        <div className="bg-gradient-to-b from-emerald-50 to-white px-8 pt-10 pb-8 text-center border-b border-dashed border-line">
          <span className="mx-auto grid place-items-center w-16 h-16 rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"><CheckIcon /></span>
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight">Booking confirmed!</h1>
          <p className="mt-2 text-muted">Your seat is reserved. Check in from your dashboard when you arrive.</p>
        </div>
        <div className="p-8">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold tracking-[0.15em] text-muted">BOOKING #SH-{String(b.booking_id).padStart(5, '0')}</p>
            <StatusPill status={b.status} />
          </div>
          <div className="mt-6">
            <p className="text-sm text-muted">Space</p>
            <p className="font-bold text-lg">{b.space_name}</p>
            <p className="text-xs text-muted">{b.space_location}</p>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-6">
            <div><p className="text-sm text-muted">Seat</p><p className="text-2xl font-extrabold text-brand-600">{b.seat_number}</p></div>
            <div><p className="text-sm text-muted">Date</p><p className="font-bold">{start.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</p></div>
            <div><p className="text-sm text-muted">Start time</p><p className="font-bold">{formatTime(b.start_time)}</p></div>
            <div><p className="text-sm text-muted">End time</p><p className="font-bold">{formatTime(b.end_time)}</p></div>
            <div><p className="text-sm text-muted">Pay at the desk</p><p className="font-bold">{money(total)}</p></div>
          </div>
          <div className="mt-6 flex gap-2 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-700">
            <span className="mt-0.5"><ClockIcon /></span>
            <span>Check-in opens 10 minutes before start ({t(new Date(start.getTime() - 600000))}) and closes 15 minutes after ({t(new Date(start.getTime() + 900000))}). Missed check-in becomes a no-show.</span>
          </div>
          <div className="mt-8 grid sm:grid-cols-2 gap-3">
            <Link to="/student/dashboard" className="btn btn-primary !py-3.5">Go to my dashboard</Link>
            <Link to="/" className="btn btn-outline !py-3.5">Book another seat</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
