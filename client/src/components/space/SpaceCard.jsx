import { Link } from 'react-router-dom';
import { PinIcon } from '../common/Icons';
import StarRating from '../review/StarRating';
import { money } from '../../utils/format';

const GRADIENTS = [
  'from-indigo-200 to-sky-100',
  'from-amber-200 to-rose-100',
  'from-emerald-200 to-teal-100',
  'from-fuchsia-200 to-indigo-100',
  'from-sky-200 to-cyan-100',
  'from-rose-200 to-orange-100',
];

export default function SpaceCard({ space }) {
  const gradient = GRADIENTS[space.space_id % GRADIENTS.length];
  const free = space.free_now ?? 0;
  const freeTone = free === 0 ? 'bg-rose-50 text-rose-700' : free < 5 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700';

  return (
    <Link to={`/spaces/${space.space_id}`} className="group card overflow-hidden hover:shadow-xl hover:shadow-slate-200/70 hover:-translate-y-0.5 transition">
      <div className={`relative h-36 bg-gradient-to-br ${gradient} dot-grid`}>
        <div className="absolute left-4 bottom-4 grid grid-cols-6 gap-1.5 opacity-80">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className={`w-3.5 h-3.5 rounded ${i % 4 === 0 ? 'bg-white/40' : 'bg-white/90'}`} />
          ))}
        </div>
        <span className="absolute right-3 top-3 px-2.5 py-1 rounded-full text-xs font-bold bg-white/90 text-ink">
          {money(space.price_per_hour)}/hr
        </span>
      </div>
      <div className="p-5">
        <h3 className="font-bold text-[17px] leading-snug group-hover:text-brand-600">{space.name}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><PinIcon /> {space.location}</p>
        <div className="mt-3 flex items-center gap-2 text-sm">
          <StarRating value={space.avg_rating} />
          {space.review_count > 0 ? (
            <><b>{space.avg_rating.toFixed(1)}</b> <span className="text-muted">({space.review_count} review{space.review_count === 1 ? '' : 's'})</span></>
          ) : (
            <span className="text-muted">No reviews yet</span>
          )}
        </div>
        {space.facilities?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {space.facilities.slice(0, 4).map((f) => (
              <span key={f} className="px-2 py-0.5 rounded-md bg-slate-100 text-[11px] font-semibold text-slate-600">{f}</span>
            ))}
          </div>
        )}
        <div className="mt-4 pt-4 border-t border-line flex items-center justify-between">
          <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${freeTone}`}>{free} of {space.seat_count} seats free</span>
          <span className="text-sm font-semibold text-brand-600">View seats →</span>
        </div>
      </div>
    </Link>
  );
}
