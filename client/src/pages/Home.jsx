import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import SearchBar from '../components/space/SearchBar';
import SpaceCard from '../components/space/SpaceCard';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import { listSpaces } from '../api/space.api';
import { errorMessage } from '../api/axios';

export default function Home() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const location = params.get('location') || '';
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [freeOnly, setFreeOnly] = useState(false);
  const [sort, setSort] = useState('rating');

  useEffect(() => {
    setLoading(true);
    listSpaces({ q: q || undefined, location: location || undefined })
      .then((s) => { setSpaces(s); setError(''); })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [q, location]);

  const shown = useMemo(() => {
    let list = freeOnly ? spaces.filter((s) => s.free_now > 0) : [...spaces];
    if (sort === 'rating') list.sort((a, b) => b.avg_rating - a.avg_rating);
    if (sort === 'free') list.sort((a, b) => b.free_now - a.free_now);
    if (sort === 'price') list.sort((a, b) => a.price_per_hour - b.price_per_hour);
    return list;
  }, [spaces, freeOnly, sort]);

  const totals = useMemo(() => {
    const seats = spaces.reduce((n, s) => n + s.seat_count, 0);
    const rated = spaces.filter((s) => s.review_count > 0);
    const avg = rated.length ? rated.reduce((n, s) => n + s.avg_rating, 0) / rated.length : 0;
    return { seats, avg };
  }, [spaces]);

  const onSearch = (v) => {
    const next = {};
    if (v.q) next.q = v.q;
    if (v.location) next.location = v.location;
    setParams(next);
  };

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-white">
        <div className="absolute inset-0 dot-grid opacity-60" />
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-brand-100 blur-3xl opacity-70" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Live seat availability
          </span>
          <h1 className="mt-5 text-4xl sm:text-5xl font-extrabold tracking-tight max-w-2xl leading-[1.1]">
            Find a quiet seat to study, <span className="text-brand-600">book it in seconds.</span>
          </h1>
          <p className="mt-4 text-lg text-muted max-w-xl">See which library and study room seats are free right now, pick your time slot and walk in.</p>
          <div className="mt-8"><SearchBar key={q + location} initialQ={q} initialLocation={location} onSearch={onSearch} /></div>
          <div className="mt-6 flex flex-wrap gap-6 text-sm text-muted">
            <span><b className="text-ink text-base">{spaces.length}</b> study spaces</span>
            <span><b className="text-ink text-base">{totals.seats.toLocaleString()}</b> seats</span>
            {totals.avg > 0 && <span><b className="text-ink text-base">{totals.avg.toFixed(1)}★</b> average rating</span>}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">{q || location ? 'Search results' : 'Study spaces near you'}</h2>
            <p className="text-muted mt-1 text-sm">
              Showing {shown.length} result{shown.length === 1 ? '' : 's'}
              {(q || location) && (
                <> · <button className="text-brand-600 font-semibold" onClick={() => setParams({})}>Clear search</button></>
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <label className="chip">
              <input type="checkbox" className="hidden" checked={freeOnly} onChange={(e) => setFreeOnly(e.target.checked)} />
              <span className="inline-block px-3 py-2 rounded-xl border border-line bg-white text-sm font-semibold cursor-pointer">Free seats now</span>
            </label>
            <select className="field !w-auto !py-2 text-sm font-semibold" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
              <option value="rating">Sort: Top rated</option>
              <option value="free">Most free seats</option>
              <option value="price">Lowest price</option>
            </select>
          </div>
        </div>
        {loading ? (
          <Loader />
        ) : error ? (
          <EmptyState title="Could not load spaces" text={error} />
        ) : shown.length === 0 ? (
          <EmptyState title="No study spaces found" text="Try another name or location." />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {shown.map((s) => <SpaceCard key={s.space_id} space={s} />)}
          </div>
        )}
      </section>
    </>
  );
}
