const ITEMS = [
  ['Available', 'bg-[#DCFCE7] border-[#86EFAC]'],
  ['Reserved', 'bg-[#FEF9C3] border-[#FDE047]'],
  ['Occupied', 'bg-[#FEE2E2] border-[#FCA5A5]'],
  ['Unavailable', 'bg-[#F3F4F6] border-[#D1D5DB] border-dashed'],
];

export default function StatusLegend() {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
      {ITEMS.map(([label, cls]) => (
        <span key={label} className="inline-flex items-center gap-2">
          <span className={`w-4 h-4 rounded-md border-2 ${cls}`} /> {label}
        </span>
      ))}
    </div>
  );
}
