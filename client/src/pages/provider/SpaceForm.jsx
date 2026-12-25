import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { createSpace, getSpace, updateSpace } from '../../api/space.api';
import { errorMessage } from '../../api/axios';
import useAuth from '../../hooks/useAuth';
import Loader from '../../components/common/Loader';

const FACILITIES = ['Wi-Fi', 'Air conditioned', 'Power at every seat', 'Water', 'Lockers', 'Silent zone', 'Coffee', 'Printer', 'Fan', 'Parking'];

const EMPTY = { name: '', location: '', description: '', open_time: '08:00', close_time: '22:00', price_per_hour: 0, facilities: [], initial_seats: 10 };

// FR-SP-01, FR-SP-02
export default function SpaceForm() {
  const { id } = useParams();
  const editing = !!id;
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [extra, setExtra] = useState('');
  const [loading, setLoading] = useState(editing);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!editing) return;
    getSpace(id)
      .then(({ space }) => {
        if (space.owner_id !== user.user_id) {
          toast.error('You can only edit your own spaces');
          navigate('/provider/spaces');
          return;
        }
        setForm({
          name: space.name, location: space.location, description: space.description || '',
          open_time: space.open_time.slice(0, 5), close_time: space.close_time.slice(0, 5),
          price_per_hour: space.price_per_hour, facilities: space.facilities, initial_seats: 0,
        });
      })
      .catch((err) => toast.error(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [editing, id, navigate, user.user_id]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const toggle = (f) => setForm({ ...form, facilities: form.facilities.includes(f) ? form.facilities.filter((x) => x !== f) : [...form.facilities, f] });
  const addExtra = () => {
    const f = extra.trim();
    if (f && !form.facilities.includes(f)) setForm({ ...form, facilities: [...form.facilities, f] });
    setExtra('');
  };

  const submit = async (e) => {
    e.preventDefault();
    if (form.open_time >= form.close_time) return setError('Close time must be after open time');
    setBusy(true);
    setError('');
    const body = { ...form, price_per_hour: Number(form.price_per_hour) || 0, initial_seats: Number(form.initial_seats) || 0 };
    try {
      if (editing) {
        await updateSpace(id, body);
        toast.success('Space updated');
        navigate('/provider/spaces');
      } else {
        const space = await createSpace(body);
        toast.success('Space created');
        navigate(`/provider/spaces/${space.space_id}/seats`);
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader full />;
  const custom = form.facilities.filter((f) => !FACILITIES.includes(f));

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <nav className="text-sm text-muted mb-4"><Link to="/provider/spaces" className="hover:text-ink">My spaces</Link> <span className="mx-2">/</span> <span className="font-semibold text-ink">{editing ? 'Edit space' : 'New space'}</span></nav>
      <h1 className="text-3xl font-extrabold tracking-tight">{editing ? 'Edit study space' : 'Add a study space'}</h1>
      <p className="text-muted mt-1">Students see these details on the search page and the space page.</p>

      <form onSubmit={submit} className="card p-6 sm:p-8 mt-8 space-y-5">
        {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
        <div>
          <label className="label" htmlFor="name">Space name</label>
          <input id="name" className="field" required minLength={2} maxLength={100} placeholder="Central Library Reading Hall" value={form.name} onChange={set('name')} />
        </div>
        <div>
          <label className="label" htmlFor="location">Location</label>
          <input id="location" className="field" required maxLength={200} placeholder="House 12, Road 7, Dhanmondi, Dhaka" value={form.location} onChange={set('location')} />
        </div>
        <div>
          <label className="label" htmlFor="desc">Description <span className="text-muted font-normal">(optional)</span></label>
          <textarea id="desc" className="field min-h-[80px]" maxLength={1000} value={form.description} onChange={set('description')} />
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="label" htmlFor="open">Opens at</label>
            <input id="open" type="time" className="field" required value={form.open_time} onChange={set('open_time')} />
          </div>
          <div>
            <label className="label" htmlFor="close">Closes at</label>
            <input id="close" type="time" className="field" required value={form.close_time} onChange={set('close_time')} />
          </div>
          <div>
            <label className="label" htmlFor="price">Price per hour (৳)</label>
            <input id="price" type="number" min="0" step="1" className="field" value={form.price_per_hour} onChange={set('price_per_hour')} />
          </div>
        </div>
        <div>
          <span className="label">Facilities</span>
          <div className="flex flex-wrap gap-2">
            {[...FACILITIES, ...custom].map((f) => (
              <label key={f} className="chip">
                <input type="checkbox" className="hidden" checked={form.facilities.includes(f)} onChange={() => toggle(f)} />
                <span className="inline-block px-3 py-1.5 rounded-xl border border-line bg-white text-sm font-semibold cursor-pointer">{f}</span>
              </label>
            ))}
          </div>
          <div className="mt-3 flex gap-2 max-w-sm">
            <input className="field !py-2" placeholder="Other facility" value={extra} maxLength={40} onChange={(e) => setExtra(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addExtra(); } }} />
            <button type="button" className="btn btn-outline !py-2" onClick={addExtra}>Add</button>
          </div>
        </div>
        {!editing && (
          <div>
            <label className="label" htmlFor="seats">Create seats now</label>
            <input id="seats" type="number" min="0" max="200" className="field max-w-[160px]" value={form.initial_seats} onChange={set('initial_seats')} />
            <p className="mt-1 text-xs text-muted">Seats are numbered A1–A8, B1–B8… You can edit them in the seat editor.</p>
          </div>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Link to="/provider/spaces" className="btn btn-outline">Cancel</Link>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create space'}</button>
        </div>
      </form>
    </div>
  );
}
