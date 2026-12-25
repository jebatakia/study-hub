export default function EmptyState({ title, text, action }) {
  return (
    <div className="card p-10 text-center">
      <div className="mx-auto w-12 h-12 rounded-2xl bg-brand-50 grid place-items-center text-brand-600 text-xl">∅</div>
      <h3 className="mt-4 font-bold">{title}</h3>
      {text && <p className="mt-1 text-sm text-muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
