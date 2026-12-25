import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import useSeatSocket from '../hooks/useSeatSocket';
import * as spaceApi from '../api/space.api';
import { createBooking } from '../api/booking.api';
import { errorMessage } from '../api/axios';
import Loader from '../components/common/Loader';
import NotFound from './NotFound';
import SeatMap from '../components/seat/SeatMap';
import StatusLegend from '../components/seat/StatusLegend';
import SlotPicker from '../components/booking/SlotPicker';
import StarRating from '../components/review/StarRating';
import ReviewList from '../components/review/ReviewList';
import ReviewForm from '../components/review/ReviewForm';
import { ConfirmDialog } from '../components/common/Modal';
import { AlertIcon, ClockIcon, PinIcon } from '../components/common/Icons';
import {
  addDays, addMinutesToTime, durationLabel, formatRange, formatTime, minutesBetween, money, nextHalfHour, toDate, todayStr,
} from '../utils/format';

function defaultSlot(space) {
  const open = space.open_time.slice(0, 5);
  const close = space.close_time.slice(0, 5);
  const start = nextHalfHour();
  if (start >= open && addMinutesToTime(start, 60) <= close) {
    const end = addMinutesToTime(start, 120) <= close ? addMinutesToTime(start, 120) : close;
    return { date: todayStr(), start, end };
  }
  const tomorrowStart = open;
  const tomorrowEnd = addMinutesToTime(open, 120) <= close ? addMinutesToTime(open, 120) : close;
  return { date: start < open ? todayStr() : addDays(todayStr(), 1), start: tomorrowStart, end: tomorrowEnd };
}

/** Client-side check of FR-BK-02 / FR-BK-05 so the student sees problems before pressing Book */
function slotProblem(space, slot) {
  if (!slot.date || !slot.start || !slot.end) return 'Choose a date, start time and end time';
  const mins = minutesBetween(slot.start, slot.end);
  if (mins <= 0) return 'End time must be after start time';
  if (mins < 30 || mins > 240) return 'A booking must be between 30 minutes and 4 hours';
  if (slot.start < space.open_time.slice(0, 5) || slot.end > space.close_time.slice(0, 5)) {
    return `Pick a time inside opening hours (${formatRange(space.open_time, space.close_time)})`;
  }
  if (toDate(slot.date, slot.start) < new Date(Date.now() - 60000)) return 'This time is already in the past';
  if (slot.date > addDays(todayStr(), 7)) return 'You can book at most 7 days ahead';
  return '';
}

export default function SpaceDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [space, setSpace] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [slot, setSlot] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [alert, setAlert] = useState('');
  const [booking, setBooking] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(new Date());
  const [flashIds, setFlashIds] = useState([]);
  const [eligibility, setEligibility] = useState(null);
  const [editingReview, setEditingReview] = useState(null);
  const [reviewBusy, setReviewBusy] = useState(false);
  const [deleteReview, setDeleteReview] = useState(null);
  const slotRef = useRef(null);
  slotRef.current = slot;

  // Load the space
  const loadSpace = useCallback(async () => {
    try {
      const data = await spaceApi.getSpace(id);
      setSpace(data.space);
      setReviews(data.reviews);
      setSlot((s) => s || defaultSlot(data.space));
    } catch (err) {
      if (err.response?.status === 404) setNotFound(true);
      else toast.error(errorMessage(err));
    }
  }, [id]);

  useEffect(() => { loadSpace(); }, [loadSpace]);

  // Seat availability for the chosen slot (FR-RT-04)
  const problem = space && slot ? slotProblem(space, slot) : '';
  const loadAvailability = useCallback(async () => {
    const s = slotRef.current;
    if (!s || !s.date || !s.start || !s.end || minutesBetween(s.start, s.end) <= 0) return;
    try {
      const data = await spaceApi.getAvailability(id, { date: s.date, start: s.start, end: s.end });
      setAvailability(data);
      setUpdatedAt(new Date());
      return data;
    } catch (err) {
      toast.error(errorMessage(err));
    }
    return null;
  }, [id]);

  useEffect(() => { loadAvailability(); }, [loadAvailability, slot]);

  // Drop the selection if the seat is no longer free for the new slot
  useEffect(() => {
    if (!availability || !selectedId) return;
    const s = availability.seats.find((x) => x.seat_id === selectedId);
    if (!s || s.status !== 'available') setSelectedId(null);
  }, [availability, selectedId]);

  // Live updates (FR-RT-02)
  useSeatSocket(Number(id), async ({ seat_id: seatId }) => {
    const data = await loadAvailability();
    setFlashIds([seatId]);
    setTimeout(() => setFlashIds([]), 1300);
    if (data && seatId === selectedId) {
      const s = data.seats.find((x) => x.seat_id === seatId);
      if (!s || s.status !== 'available') {
        setAlert(`Seat ${s ? s.seat_number : ''} was just booked by someone else. Please choose another seat.`);
      }
    }
  });

  // Is this student allowed to review? (FR-RV-02)
  useEffect(() => {
    if (user?.role === 'student') spaceApi.reviewEligibility(id).then(setEligibility).catch(() => {});
    else setEligibility(null);
  }, [id, user, reviews.length]);

  const seats = availability?.seats || [];
  const selected = seats.find((s) => s.seat_id === selectedId);
  const mins = slot ? minutesBetween(slot.start || '00:00', slot.end || '00:00') : 0;
  const total = space && mins > 0 ? (space.price_per_hour * mins) / 60 : 0;
  const myReview = useMemo(() => reviews.find((r) => r.user_id === user?.user_id), [reviews, user]);

  const onBook = async () => {
    if (!user) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    if (!selected || problem) return;
    setBooking(true);
    setAlert('');
    try {
      const b = await createBooking({ seat_id: selected.seat_id, booking_date: slot.date, start_time: slot.start, end_time: slot.end });
      toast.success('Booking confirmed!');
      navigate(`/bookings/${b.booking_id}/confirmation`);
    } catch (err) {
      const reason = err.response?.data?.details?.reason;
      if (reason === 'seat_taken') {
        setAlert(`Seat no longer available. Someone booked ${selected.seat_number} a moment ago. Please choose another seat.`);
        setSelectedId(null);
        loadAvailability();
      } else {
        setAlert(errorMessage(err, 'Booking failed'));
      }
    } finally {
      setBooking(false);
    }
  };

  const submitReview = async (data) => {
    setReviewBusy(true);
    try {
      if (editingReview) await spaceApi.updateReview(editingReview.review_id, data);
      else await spaceApi.createReview(id, data);
      toast.success(editingReview ? 'Review updated' : 'Thanks for your review!');
      setEditingReview(null);
      await loadSpace();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setReviewBusy(false);
    }
  };

  const confirmDeleteReview = async () => {
    try {
      await spaceApi.deleteReview(deleteReview.review_id);
      toast.success('Review deleted');
      setDeleteReview(null);
      await loadSpace();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  if (notFound) return <NotFound />;
  if (!space || !slot) return <Loader full />;

  const canBookRole = !user || user.role === 'student';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <nav className="text-sm text-muted mb-5">
        <Link to="/" className="hover:text-ink">Spaces</Link> <span className="mx-2">/</span>
        <span className="font-semibold text-ink">{space.name}</span>
      </nav>

      {/* Header */}
      <section className="card overflow-hidden">
        <div className="relative h-40 sm:h-48 bg-gradient-to-br from-indigo-200 via-indigo-100 to-sky-100 dot-grid">
          <span className="absolute left-5 top-5 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 text-emerald-700 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Live · updated {updatedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>
        <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">{space.name}</h1>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5"><PinIcon /> {space.location}</span>
              <span className="inline-flex items-center gap-1.5"><ClockIcon /> Open {formatRange(space.open_time, space.close_time)}</span>
              <span className="inline-flex items-center gap-1.5">
                <StarRating value={space.avg_rating} />
                {space.review_count ? <><b className="text-ink">{space.avg_rating.toFixed(1)}</b> ({space.review_count} review{space.review_count === 1 ? '' : 's'})</> : 'No reviews yet'}
              </span>
            </div>
            {space.description && <p className="mt-3 text-sm text-muted max-w-2xl">{space.description}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              {space.facilities.map((f) => <span key={f} className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-600">{f}</span>)}
            </div>
          </div>
          <div className="lg:text-right shrink-0">
            <p><span className="text-3xl font-extrabold">{money(space.price_per_hour)}</span><span className="text-muted">/hour</span></p>
            <p className="text-sm font-semibold text-emerald-700">{space.free_now} of {space.seat_count} seats free now</p>
          </div>
        </div>
      </section>

      <div className="mt-8 grid lg:grid-cols-[1fr_340px] gap-8 items-start">
        {/* Seat map */}
          <section className="card p-6 sm:p-8 min-w-0 order-1 lg:order-none lg:col-start-1 lg:row-start-1">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-extrabold">Choose your seat</h2>
                <p className="text-sm text-muted mt-1">
                  Showing {formatRange(slot.start, slot.end)} · colours update live as other students book.
                </p>
              </div>
              <StatusLegend />
            </div>
            {availability ? (
              <SeatMap seats={seats} selectedId={selectedId} flashIds={flashIds} onSelect={(s) => { setSelectedId(s.seat_id); setAlert(''); }} />
            ) : (
              <Loader />
            )}
            {availability && (
              <p className="mt-4 text-sm text-muted">
                <b className="text-ink">{availability.free}</b> of {availability.total} seats free for this slot
              </p>
            )}
            {alert && (
              <div className="mt-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
                <span className="mt-0.5"><AlertIcon /></span> <span>{alert}</span>
              </div>
            )}
          </section>

          {/* Reviews */}
          <section id="reviews" className="card p-6 sm:p-8 min-w-0 order-3 lg:order-none lg:col-start-1 lg:row-start-2">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-extrabold">Reviews</h2>
              <span className="flex items-center gap-2 text-sm">
                <StarRating value={space.avg_rating} size={16} />
                <b className="text-lg">{space.review_count ? space.avg_rating.toFixed(1) : '–'}</b>
                <span className="text-muted">· {space.review_count} review{space.review_count === 1 ? '' : 's'}</span>
              </span>
            </div>
            <div className="mt-5">
              {eligibility?.can_review && !myReview && <ReviewForm onSubmit={submitReview} busy={reviewBusy} />}
              {editingReview && <ReviewForm initial={editingReview} onSubmit={submitReview} onCancel={() => setEditingReview(null)} busy={reviewBusy} />}
              {user?.role === 'student' && eligibility && !eligibility.can_review && (
                <p className="text-sm text-muted bg-canvas rounded-xl px-4 py-3">You can write a review after you complete a booking here.</p>
              )}
            </div>
            <ReviewList reviews={reviews} currentUserId={user?.user_id} onEdit={setEditingReview} onDelete={setDeleteReview} />
          </section>

        {/* Booking panel (after the seat map on phones, right column on desktop) */}
        <aside className="card p-6 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:row-span-2 order-2 lg:order-none">
          <h2 className="text-lg font-extrabold mb-4">Book a seat</h2>
          <SlotPicker value={slot} onChange={(v) => { setSlot(v); setAlert(''); }} />
          <div className={`mt-4 flex gap-2 rounded-xl border px-3 py-2.5 text-xs ${problem ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-amber-200 bg-amber-50 text-amber-800'}`}>
            <span className="mt-0.5"><AlertIcon size={14} /></span>
            <span>{problem || `Bookings must be inside opening hours (${formatRange(space.open_time, space.close_time)}), 30 min to 4 hours, and must not clash with your other bookings.`}</span>
          </div>
          <dl className="mt-4 rounded-2xl border border-line p-4 text-sm space-y-2.5">
            <div className="flex justify-between"><dt className="text-muted">Selected seat</dt><dd className="font-bold">{selected?.seat_number || '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Time</dt><dd className="font-semibold">{mins > 0 ? formatRange(slot.start, slot.end) : '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Duration</dt><dd className="font-semibold">{durationLabel(slot.start || '00:00', slot.end || '00:00')}</dd></div>
            <div className="flex justify-between border-t border-line pt-2.5"><dt className="font-bold">Total</dt><dd className="font-extrabold">{money(total)}</dd></div>
          </dl>
          <button className="btn btn-primary w-full mt-5 !py-3.5 text-base" onClick={onBook}
            disabled={booking || !canBookRole || (user && (!selected || !!problem))}>
            {booking ? 'Booking…' : !user ? 'Log in to book' : selected ? `Book seat ${selected.seat_number}` : 'Select a free seat'}
          </button>
          <p className="mt-3 text-center text-xs text-muted">
            {!user && <>Not logged in? You will be sent to <Link to="/login" state={{ from: location.pathname }} className="text-brand-600 font-semibold">Log in</Link> first.</>}
            {user && !canBookRole && 'Only student accounts can book seats.'}
            {user && canBookRole && `Check-in opens 10 min before ${slot.start ? formatTime(slot.start) : 'the start'}.`}
          </p>
        </aside>
      </div>

      <ConfirmDialog open={!!deleteReview} title="Delete your review?" message="This cannot be undone." danger confirmText="Delete review"
        onConfirm={confirmDeleteReview} onClose={() => setDeleteReview(null)} />
    </div>
  );
}
