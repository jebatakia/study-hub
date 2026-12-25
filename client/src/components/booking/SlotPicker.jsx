import { addDays, todayStr } from '../../utils/format';

/** Date + start/end time inputs (FR-RT-04, FR-BK-01) */
export default function SlotPicker({ value, onChange }) {
  const set = (k) => (e) => onChange({ ...value, [k]: e.target.value });
  const today = todayStr();
  return (
    <div className="space-y-4">
      <div>
        <label className="label" htmlFor="slot-date">Date</label>
        <input id="slot-date" type="date" className="field" value={value.date} min={today} max={addDays(today, 7)} onChange={set('date')} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="slot-start">Start time</label>
          <input id="slot-start" type="time" step="900" className="field" value={value.start} onChange={set('start')} />
        </div>
        <div>
          <label className="label" htmlFor="slot-end">End time</label>
          <input id="slot-end" type="time" step="900" className="field" value={value.end} onChange={set('end')} />
        </div>
      </div>
    </div>
  );
}
