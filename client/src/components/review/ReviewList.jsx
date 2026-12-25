import Avatar from '../common/Avatar';
import StarRating from './StarRating';
import { timeAgo } from '../../utils/format';

export default function ReviewList({ reviews, currentUserId, onEdit, onDelete }) {
  if (!reviews.length) return <p className="py-6 text-sm text-muted">No reviews yet. Students can review after a completed booking.</p>;
  return (
    <ul className="divide-y divide-line">
      {reviews.map((r) => (
        <li key={r.review_id} className="py-5">
          <div className="flex items-start gap-3">
            <Avatar name={r.user_name} />
            <div className="flex-1">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold">{r.user_name}</p>
                  <p className="text-xs text-muted">{timeAgo(r.created_at)}</p>
                </div>
                <StarRating value={r.rating} />
              </div>
              {r.comment && <p className="mt-2 text-[15px] text-ink/80">{r.comment}</p>}
              {r.user_id === currentUserId && (
                <div className="mt-2 flex gap-3 text-xs font-semibold">
                  <button className="text-brand-600 hover:underline" onClick={() => onEdit?.(r)}>Edit</button>
                  <button className="text-rose-600 hover:underline" onClick={() => onDelete?.(r)}>Delete</button>
                </div>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
