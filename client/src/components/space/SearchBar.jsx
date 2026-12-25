import { useState } from 'react';
import { PinIcon, SearchIcon } from '../common/Icons';

export default function SearchBar({ initialQ = '', initialLocation = '', onSearch }) {
  const [q, setQ] = useState(initialQ);
  const [location, setLocation] = useState(initialLocation);

  const submit = (e) => {
    e.preventDefault();
    onSearch({ q: q.trim(), location: location.trim() });
  };

  return (
    <form onSubmit={submit} className="card p-2 flex flex-col sm:flex-row gap-2 max-w-3xl shadow-lg shadow-slate-200/60">
      <label className="flex items-center gap-3 flex-1 px-3">
        <span className="text-muted"><SearchIcon /></span>
        <input value={q} onChange={(e) => setQ(e.target.value)} className="w-full py-3 outline-none text-[15px]" placeholder="Search by space name…" aria-label="Space name" />
      </label>
      <label className="flex items-center gap-3 flex-1 px-3 sm:border-l border-line">
        <span className="text-muted"><PinIcon /></span>
        <input value={location} onChange={(e) => setLocation(e.target.value)} className="w-full py-3 outline-none text-[15px]" placeholder="Location (e.g. Dhanmondi)" aria-label="Location" />
      </label>
      <button className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold">Search</button>
    </form>
  );
}
