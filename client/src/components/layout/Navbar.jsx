import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Avatar from '../common/Avatar';
import { LogoIcon, MenuIcon } from '../common/Icons';

const LINKS = {
  guest: [{ to: '/', label: 'Find spaces' }],
  student: [
    { to: '/', label: 'Find spaces' },
    { to: '/student/dashboard', label: 'Dashboard' },
    { to: '/student/history', label: 'History' },
  ],
  provider: [
    { to: '/provider/dashboard', label: 'Dashboard' },
    { to: '/provider/spaces', label: 'My spaces' },
  ],
  admin: [{ to: '/admin', label: 'Admin panel' }],
};

const ROLE_LABEL = { student: 'Student', provider: 'Provider', admin: 'Admin' };

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 font-extrabold text-lg tracking-tight">
      <span className="grid place-items-center w-9 h-9 rounded-xl bg-brand-600 text-white shadow-sm shadow-brand-600/30">
        <LogoIcon />
      </span>
      <span>Study<span className="text-brand-600">Hub</span></span>
    </Link>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const links = LINKS[user?.role || 'guest'];

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-xl text-sm font-semibold transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-muted hover:text-ink'}`;

  const onLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 bg-white/85 backdrop-blur border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-6">
        <Logo />
        <nav className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className={linkClass}>{l.label}</NavLink>
          ))}
        </nav>
        <div className="ml-auto hidden md:flex items-center gap-2">
          {user ? (
            <>
              <Link to="/profile" className="flex items-center gap-2.5 px-2 py-1 rounded-xl hover:bg-canvas">
                <Avatar name={user.name} />
                <span className="leading-tight">
                  <span className="block text-sm font-bold">{user.name}</span>
                  <span className="block text-[11px] text-muted">{ROLE_LABEL[user.role]}</span>
                </span>
              </Link>
              <button onClick={onLogout} className="px-4 py-2 text-sm font-semibold text-muted hover:text-ink">Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-4 py-2 text-sm font-semibold text-ink hover:text-brand-600">Log in</Link>
              <Link to="/register" className="btn btn-primary !py-2">Sign up</Link>
            </>
          )}
        </div>
        <button className="ml-auto md:hidden p-2 -mr-2 text-ink" onClick={() => setOpen((o) => !o)} aria-label="Menu">
          <MenuIcon />
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-line bg-white px-4 py-3 space-y-1">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className={(p) => `block ${linkClass(p)}`} onClick={() => setOpen(false)}>
              {l.label}
            </NavLink>
          ))}
          {user ? (
            <>
              <NavLink to="/profile" className={(p) => `block ${linkClass(p)}`} onClick={() => setOpen(false)}>Profile</NavLink>
              <button onClick={onLogout} className="block w-full text-left px-3 py-2 text-sm font-semibold text-rose-600">Log out</button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link to="/login" className="btn btn-outline flex-1" onClick={() => setOpen(false)}>Log in</Link>
              <Link to="/register" className="btn btn-primary flex-1" onClick={() => setOpen(false)}>Sign up</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
