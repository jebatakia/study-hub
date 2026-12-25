import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import * as spaceApi from '../../api/space.api';
import { errorMessage } from '../../api/axios';
import useAuth from '../../hooks/useAuth';
import useSeatSocket from '../../hooks/useSeatSocket';
import Loader from '../../components/common/Loader';
import SeatMap from '../../components/seat/SeatMap';
import StatusLegend from '../../components/seat/StatusLegend';
import Modal, { ConfirmDialog } from '../../components/common/Modal';
import { PlusIcon, TrashIcon } from '../../components/common/Icons';
import { SEAT_LABEL } from '../../utils/format';

const STATUS_OPTIONS = [
  ['available', 'bg-[#DCFCE7] border-[#86EFAC]'],
  ['reserved', 'bg-[#FEF9C3] border-[#FDE047]'],
  ['occupied', 'bg-[#FEE2E2] border-[#FCA5A5]'],
  ['unavailable', 'bg-[#F3F4F6] border-[#D1D5DB] border-dashed'],
];

/** Next free row letter, e.g. rows A–E used -> F */
function nextRowLetter(seats) {
  const used = new Set(seats.map((s) => (/^([A-Z]+)/.exec(s.seat_number) || [])[1]).filter(Boolean));
  for (let i = 0; i < 26; i += 1) {
    const l = String.fromCharCode(65 + i);
    if (!used.has(l)) return l;
  }
  return 'Z';
}

// FR-ST-01..04, UC-11
export default function SeatEditor() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [space, setSpace] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState({ seat_number: '', status: 'available' });
  const [busy, setBusy] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [rowOpen, setRowOpen] = useState(false);
  const [newSeat, setNewSeat] = useState('');
  const [row, setRow] = useState({ letter: 'A', count: 8 });
  const [deleteWarn, setDeleteWarn] = useState(null);

  // Seats with the live status right now (bookings + manual status)
  const load = useCallback(async () => {
    try {
      const [{ space: sp }, av] = await Promise.all([spaceApi.getSpace(id), spaceApi.getAvailability(id)]);
      if (sp.owner_id !== user.user_id) {
        toast.error('You can only edit your own spaces');
        navigate('/provider/spaces');
        return;
      }
      setSpace(sp);
      setSeats(av.seats);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }, [id, navigate, user.user_id]);

  useEffect(() => { load(); }, [load]);
  useSeatSocket(Number(id), () => load());

  const selected = seats.find((s) => s.seat_id === selectedId);
  useEffect(() => {
    if (selected) setDraft({ seat_number: selected.seat_number, status: selected.seat_status });
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async () => {
    setBusy(true);
    try {
      await spaceApi.updateSeat(selected.seat_id, { seat_number: draft.seat_number, status: draft.status });
      toast.success('Seat saved');
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (force = false) => {
    setBusy(true);
    try {
      await spaceApi.deleteSeat(selected.seat_id, force);
      toast.success(`Seat ${selected.seat_number} deleted`);
      setSelectedId(null);
      setDeleteWarn(null);
      await load();
    } catch (err) {
      if (err.response?.data?.details?.reason === 'has_future_bookings') setDeleteWarn(err.response.data.error);
      else toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const addOne = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const seat = await spaceApi.addSeat(id, { seat_number: newSeat });
      toast.success(`Seat ${seat.seat_number} added`);
      setAddOpen(false);
      setNewSeat('');
      await load();
      setSelectedId(seat.seat_id);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const addRow = async (e) => {
    e.preventDefault();
    setBusy(true);
    let added = 0;
    try {
      const existing = new Set(seats.map((s) => s.seat_number));
      for (let i = 1; i <= Number(row.count); i += 1) {
        const num = `${row.letter.toUpperCase()}${i}`;
        if (!existing.has(num)) {
          await spaceApi.addSeat(id, { seat_number: num });
          added += 1;
        }
      }
      toast.success(`${added} seat${added === 1 ? '' : 's'} added`);
      setRowOpen(false);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
      load();
    }
  };

  if (!space) return <Loader full />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <nav className="text-sm text-muted mb-4">
        <Link to="/provider/spaces" className="hover:text-ink">My spaces</Link> <span className="mx-2">/</span>
        <Link to={`/spaces/${space.space_id}`} className="font-semibold text-ink hover:text-brand-600">{space.name}</Link> <span className="mx-2">/</span> Seats
      </nav>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Seat editor</h1>
          <p className="text-muted mt-1">{seats.length} seats · click a seat to edit it</p>
        </div>
        <StatusLegend />
      </div>

      <div className="mt-8 grid lg:grid-cols-[1fr_340px] gap-6 items-start">
        <section className="card p-6 min-w-0">
          <div className="flex flex-wrap gap-2 mb-6">
            <button className="btn btn-primary" onClick={() => setAddOpen(true)}><PlusIcon /> Add seat</button>
            <button className="btn btn-outline" onClick={() => { setRow({ letter: nextRowLetter(seats), count: 8 }); setRowOpen(true); }}>Add a row</button>
          </div>
          <SeatMap seats={seats} selectedId={selectedId} editable showLabels={false} onSelect={(s) => setSelectedId(s.seat_id)} />
          <p className="mt-4 text-xs text-muted">Colours show the status right now, including today&apos;s bookings. Set a status by hand for walk-in students.</p>
        </section>

        <aside className="card p-6 lg:sticky lg:top-24">
          {!selected ? (
            <div className="text-center py-10 text-sm text-muted">Select a seat on the map to edit, disable or delete it.</div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold">Seat {selected.seat_number}</h2>
                <span className={`pill ${selected.status === 'available' ? 'active' : selected.status === 'occupied' ? 'cancelled' : selected.status === 'reserved' ? 'no_show' : 'inactive'}`}>
                  {SEAT_LABEL[selected.status]} now
                </span>
              </div>
              <div className="mt-5">
                <label className="label" htmlFor="seatnum">Seat number</label>
                <input id="seatnum" className="field" maxLength={20} value={draft.seat_number} onChange={(e) => setDraft({ ...draft, seat_number: e.target.value })} />
                <p className="mt-1 text-xs text-muted">Must be unique in this space.</p>
              </div>
              <div className="mt-5">
                <span className="label">Status (manual, for walk-ins)</span>
                <div className="grid grid-cols-2 gap-2">
                  {STATUS_OPTIONS.map(([st, cls]) => (
                    <button key={st} type="button" onClick={() => setDraft({ ...draft, status: st })}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold ${draft.status === st ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-line'}`}>
                      <span className={`w-3.5 h-3.5 rounded border-2 ${cls}`} /> {SEAT_LABEL[st]}
                    </button>
                  ))}
                </div>
              </div>
              <label className="mt-4 flex items-center justify-between rounded-xl border border-line px-4 py-3 text-sm font-semibold cursor-pointer">
                Seat enabled
                <input type="checkbox" className="w-5 h-5 accent-brand-600" checked={draft.status !== 'unavailable'}
                  onChange={(e) => setDraft({ ...draft, status: e.target.checked ? 'available' : 'unavailable' })} />
              </label>
              <div className="mt-6 flex gap-2">
                <button className="btn btn-primary flex-1" disabled={busy || !draft.seat_number.trim()} onClick={save}>{busy ? 'Saving…' : 'Save seat'}</button>
                <button className="btn btn-danger" disabled={busy} onClick={() => remove(false)} aria-label="Delete seat"><TrashIcon /></button>
              </div>
            </>
          )}
        </aside>
      </div>

      <Modal open={addOpen} title="Add a seat" onClose={() => setAddOpen(false)}>
        <form onSubmit={addOne} className="mt-3">
          <label className="label" htmlFor="newseat">Seat number</label>
          <input id="newseat" className="field" autoFocus required maxLength={20} placeholder="e.g. F1" value={newSeat} onChange={(e) => setNewSeat(e.target.value)} />
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" className="btn btn-outline" onClick={() => setAddOpen(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={busy}>Add seat</button>
          </div>
        </form>
      </Modal>

      <Modal open={rowOpen} title="Add a row of seats" onClose={() => setRowOpen(false)}>
        <form onSubmit={addRow} className="mt-3 grid grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="rowl">Row letter</label>
            <input id="rowl" className="field" required maxLength={2} value={row.letter} onChange={(e) => setRow({ ...row, letter: e.target.value.toUpperCase() })} />
          </div>
          <div>
            <label className="label" htmlFor="rowc">Seats in row</label>
            <input id="rowc" type="number" min="1" max="20" className="field" required value={row.count} onChange={(e) => setRow({ ...row, count: e.target.value })} />
          </div>
          <div className="col-span-2 flex justify-end gap-2">
            <button type="button" className="btn btn-outline" onClick={() => setRowOpen(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={busy}>{busy ? 'Adding…' : `Add ${row.letter}1–${row.letter}${row.count}`}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteWarn} title="This seat has upcoming bookings" message={deleteWarn} confirmText="Delete anyway" danger busy={busy}
        onConfirm={() => remove(true)} onClose={() => setDeleteWarn(null)} />
    </div>
  );
}
