import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { deleteSpace, listMySpaces } from '../../api/space.api';
import { errorMessage } from '../../api/axios';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import StarRating from '../../components/review/StarRating';
import { ConfirmDialog } from '../../components/common/Modal';
import { AlertIcon, ClockIcon, EditIcon, GridIcon, PinIcon, PlusIcon, TrashIcon } from '../../components/common/Icons';
import { formatRange, money } from '../../utils/format';

const GRADIENTS = ['from-indigo-200 to-sky-100', 'from-rose-200 to-amber-100', 'from-emerald-200 to-teal-100', 'from-fuchsia-200 to-indigo-100', 'from-sky-200 to-cyan-100', 'from-amber-200 to-rose-100'];

// FR-SP-02
export default function MySpaces() {
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    listMySpaces().then(setSpaces).catch((err) => toast.error(errorMessage(err))).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const onDelete = async () => {
    setBusy(true);
    try {
      await deleteSpace(toDelete.space_id);
      toast.success('Space deleted');
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const seatTotal = spaces.reduce((n, s) => n + s.seat_count, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">My spaces</h1>
          <p className="text-muted mt-1">{spaces.length} spaces · {seatTotal} seats in total</p>
        </div>
        <Link to="/provider/spaces/new" className="btn btn-primary"><PlusIcon /> Add space</Link>
      </div>

      <div className="mt-8 space-y-4">
        {loading ? <Loader /> : spaces.length === 0 ? (
          <EmptyState title="No spaces yet" text="Add your first study space, then add seats so students can book."
            action={<Link to="/provider/spaces/new" className="btn btn-primary"><PlusIcon /> Add space</Link>} />
        ) : spaces.map((s) => (
          <div key={s.space_id} className="card p-5 flex flex-col md:flex-row md:items-center gap-5">
            <div className={`w-full md:w-40 h-28 rounded-2xl bg-gradient-to-br ${GRADIENTS[s.space_id % GRADIENTS.length]} dot-grid shrink-0`} />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Link to={`/spaces/${s.space_id}`} className="text-lg font-bold hover:text-brand-600">{s.name}</Link>
                <span className={`pill ${s.seat_count ? 'active' : 'inactive'}`}>{s.seat_count ? 'Live' : 'No seats'}</span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
                <span className="inline-flex items-center gap-1.5"><PinIcon /> {s.location}</span>
                <span className="inline-flex items-center gap-1.5"><ClockIcon /> {formatRange(s.open_time, s.close_time)}</span>
                <span>{money(s.price_per_hour)}/hr</span>
                <span>{s.seat_count} seats · {s.free_now} free now</span>
              </div>
              <div className="mt-2 flex items-center gap-2 text-sm">
                {s.review_count ? <><StarRating value={s.avg_rating} /> <b>{s.avg_rating.toFixed(1)}</b> <span className="text-muted">({s.review_count})</span></> : <span className="text-muted">No reviews yet</span>}
              </div>
              {!s.seat_count && (
                <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-orange-600"><AlertIcon size={14} /> No seats yet – add seats so students can book.</p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to={`/provider/spaces/${s.space_id}/seats`} className="btn btn-primary"><GridIcon /> Manage seats</Link>
              <Link to={`/provider/spaces/${s.space_id}/edit`} className="btn btn-outline"><EditIcon /> Edit</Link>
              <button className="btn btn-danger" onClick={() => setToDelete(s)}><TrashIcon /> Delete</button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={!!toDelete}
        title={`Delete ${toDelete?.name}?`}
        message="All its seats, bookings and reviews will be removed. This cannot be undone."
        confirmText="Delete space"
        danger
        busy={busy}
        onConfirm={onDelete}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
