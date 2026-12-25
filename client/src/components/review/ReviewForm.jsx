import { useState } from 'react';
import StarRating from './StarRating';

export default function ReviewForm({ initial, onSubmit, onCancel, busy }) {
  const [rating, setRating] = useState(initial?.rating || 0);
  const [comment, setComment] = useState(initial?.comment || '');
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!rating) return setError('Please choose 1 to 5 stars');
    setError('');
    onSubmit({ rating, comment: comment.trim() });
  };

  return (
    <form onSubmit={submit} className="rounded-2xl bg-brand-50/60 border border-brand-100 p-5">
      <p className="text-sm"><b>{initial ? 'Edit your review' : 'Write a review'}</b> <span className="text-muted">· you completed a booking here</span></p>
      <div className="mt-3"><StarRating value={rating} onChange={setRating} size={24} /></div>
      <textarea className="field mt-3 min-h-[90px]" maxLength={500} placeholder="How was the space? Noise, seats, Wi-Fi…"
        value={comment} onChange={(e) => setComment(e.target.value)} />
      {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
      <div className="mt-3 flex justify-end gap-2">
        {onCancel && <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>}
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : initial ? 'Save review' : 'Post review'}</button>
      </div>
    </form>
  );
}
