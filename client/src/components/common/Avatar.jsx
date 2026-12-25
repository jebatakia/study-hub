import { initials } from '../../utils/format';

const tones = ['bg-emerald-100 text-emerald-700', 'bg-amber-100 text-amber-700', 'bg-sky-100 text-sky-700', 'bg-rose-100 text-rose-700', 'bg-violet-100 text-violet-700'];

export default function Avatar({ name, size = 'w-9 h-9 text-xs' }) {
  const tone = tones[(name || '').length % tones.length];
  return <span className={`grid place-items-center rounded-full font-bold shrink-0 ${size} ${tone}`}>{initials(name)}</span>;
}
