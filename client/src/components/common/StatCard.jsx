export default function StatCard({ label, value, hint, tone = 'text-ink' }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className={`mt-2 text-3xl font-extrabold tracking-tight ${tone}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
