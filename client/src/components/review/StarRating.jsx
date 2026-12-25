import { StarIcon } from '../common/Icons';

/** Read-only stars, or an input when onChange is given */
export default function StarRating({ value = 0, onChange, size = 14 }) {
  if (onChange) {
    return (
      <div className="inline-flex gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? 's' : ''}`}
            onClick={() => onChange(n)} className="hover:scale-110 transition">
            <StarIcon size={size} filled={n <= value} />
          </button>
        ))}
      </div>
    );
  }
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => <StarIcon key={n} size={size} filled={n <= Math.round(value)} />)}
    </span>
  );
}
