export default function Loader({ text = 'Loading…', full = false }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-muted text-sm ${full ? 'min-h-[50vh]' : 'py-12'}`}>
      <span className="w-5 h-5 rounded-full border-2 border-brand-100 border-t-brand-600 animate-spin" />
      {text}
    </div>
  );
}
