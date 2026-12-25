import SeatItem from './SeatItem';

/** Group seats by their row letter: "A1".."A8" -> row A. Other names go to one row. */
function groupRows(seats) {
  const rows = new Map();
  seats.forEach((s) => {
    const m = /^([A-Za-z]+)[-\s]?(\d+)$/.exec(s.seat_number);
    const key = m ? m[1].toUpperCase() : '•';
    if (!rows.has(key)) rows.set(key, []);
    rows.get(key).push({ ...s, _n: m ? Number(m[2]) : 0 });
  });
  return [...rows.entries()]
    .sort(([a], [b]) => (a === '•' ? 1 : b === '•' ? -1 : a.localeCompare(b)))
    .map(([row, list]) => [row, list.sort((a, b) => a._n - b._n || a.seat_number.localeCompare(b.seat_number))]);
}

export default function SeatMap({ seats, selectedId, onSelect, editable = false, showLabels = true, flashIds = [] }) {
  if (!seats.length) {
    return <div className="rounded-2xl bg-canvas border border-line p-10 text-center text-sm text-muted">No seats added yet.</div>;
  }
  const rows = groupRows(seats);
  return (
    <div className="rounded-2xl bg-canvas border border-line p-4 sm:p-6 overflow-x-auto">
      <div className="min-w-max mx-auto w-fit">
        <div className="mx-auto mb-6 w-fit px-10 py-1.5 rounded-full border border-line bg-white text-[11px] font-bold tracking-[0.2em] text-muted">
          ENTRANCE · DESK
        </div>
        <div className="space-y-3">
          {rows.map(([row, list]) => {
            const half = list.length > 4 ? Math.ceil(list.length / 2) : list.length;
            return (
              <div key={row} className="flex items-center gap-3">
                <span className="w-6 text-xs font-bold text-muted text-center">{row}</span>
                <div className="flex gap-2">
                  {list.slice(0, half).map((s) => (
                    <SeatItem key={s.seat_id} seat={s} selected={s.seat_id === selectedId} editable={editable}
                      showLabel={showLabels} flash={flashIds.includes(s.seat_id)} onClick={onSelect} />
                  ))}
                </div>
                {list.length > half && (
                  <div className="flex gap-2 ml-6">
                    {list.slice(half).map((s) => (
                      <SeatItem key={s.seat_id} seat={s} selected={s.seat_id === selectedId} editable={editable}
                        showLabel={showLabels} flash={flashIds.includes(s.seat_id)} onClick={onSelect} />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
