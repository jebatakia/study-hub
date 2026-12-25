const CLASS = { available: 'free', reserved: 'reserved', occupied: 'occupied', unavailable: 'off' };
const SHORT = { available: 'Free', reserved: 'Rsvd', occupied: 'Busy', unavailable: 'N/A' };
const FULL = { available: 'Available', reserved: 'Reserved', occupied: 'Occupied', unavailable: 'Unavailable' };

/** One seat tile. Shows a short text label so status does not rely on colour alone (NFR-11). */
export default function SeatItem({ seat, selected, editable, showLabel = true, flash, onClick }) {
  const cls = selected ? 'selected' : CLASS[seat.status] || 'free';
  const clickable = editable || seat.status === 'available';
  return (
    <button
      type="button"
      className={`seat ${cls} ${editable ? 'editable' : ''} ${flash ? 'flash' : ''}`}
      onClick={() => clickable && onClick?.(seat)}
      disabled={!clickable}
      aria-pressed={selected}
      aria-label={`Seat ${seat.seat_number}, ${FULL[seat.status]}`}
      title={`${seat.seat_number} · ${FULL[seat.status]}`}
    >
      {seat.seat_number}
      {showLabel && <small>{SHORT[seat.status]}</small>}
    </button>
  );
}
