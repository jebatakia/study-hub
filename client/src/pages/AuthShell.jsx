import { Link } from 'react-router-dom';
import { LogoIcon } from '../components/common/Icons';

const TILES = ['bg-white/90', 'bg-white/30', 'bg-emerald-300', 'bg-white/90', 'bg-amber-300', 'bg-white/30'];

/** Split-screen layout shared by Login and Register */
export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <aside className="relative hidden lg:flex flex-col justify-between bg-brand-600 text-white p-12 dot-grid overflow-hidden">
        <Link to="/" className="relative flex items-center gap-2.5 font-extrabold text-lg">
          <span className="grid place-items-center w-9 h-9 rounded-xl bg-white text-brand-600"><LogoIcon /></span> StudyHub
        </Link>
        <div className="relative">
          <div className="grid grid-cols-6 gap-2.5 w-fit">
            {Array.from({ length: 18 }).map((_, i) => <span key={i} className={`w-10 h-10 rounded-xl ${TILES[i % 6]}`} />)}
          </div>
          <h2 className="mt-10 text-4xl font-extrabold tracking-tight">Your seat is waiting.</h2>
          <p className="mt-4 text-white/80 max-w-md">Check live seat maps, book a time slot and check in when you arrive.</p>
        </div>
        <p className="relative text-sm text-white/70">Smart Study Room &amp; Seat Finder</p>
      </aside>
      <main className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <Link to="/" className="lg:hidden mb-8 flex items-center gap-2.5 font-extrabold text-lg">
            <span className="grid place-items-center w-9 h-9 rounded-xl bg-brand-600 text-white"><LogoIcon /></span>
            Study<span className="text-brand-600 -ml-2.5">Hub</span>
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
