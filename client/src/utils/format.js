// Date and time display helpers (all times are local Bangladesh time)

const pad = (n) => String(n).padStart(2, '0');

export function todayStr(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function addDays(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return todayStr(new Date(y, m - 1, d + days));
}

export function toDate(dateStr, timeStr = '00:00') {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  return new Date(y, m - 1, d, hh, mm);
}

/** '14:30:00' -> '2:30 PM' */
export function formatTime(t) {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${pad(m)} ${suffix}`;
}

export const formatRange = (s, e) => `${formatTime(s)} – ${formatTime(e)}`;

/** '2026-12-17' -> 'Today, 17 Dec' / 'Sat, 19 Dec' */
export function formatDate(dateStr, { relative = true } = {}) {
  if (!dateStr) return '';
  const d = toDate(dateStr.slice(0, 10));
  const label = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  if (relative) {
    const today = todayStr();
    if (dateStr.slice(0, 10) === today) return `Today, ${label}`;
    if (dateStr.slice(0, 10) === addDays(today, 1)) return `Tomorrow, ${label}`;
  }
  return `${d.toLocaleDateString('en-GB', { weekday: 'short' })}, ${label}`;
}

export function formatMonthYear(dateTimeStr) {
  if (!dateTimeStr) return '';
  return toDate(dateTimeStr.slice(0, 10)).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
}

export function timeAgo(dateTimeStr) {
  if (!dateTimeStr) return '';
  const then = new Date(dateTimeStr.replace(' ', 'T'));
  const diff = (Date.now() - then.getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
  const days = Math.floor(diff / 86400);
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${days >= 14 ? 's' : ''} ago`;
  return formatMonthYear(dateTimeStr);
}

export function minutesBetween(start, end) {
  const toMin = (t) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };
  return toMin(end) - toMin(start);
}

export function durationLabel(start, end) {
  const min = minutesBetween(start, end);
  if (min <= 0) return '—';
  const h = Math.floor(min / 60);
  const m = min % 60;
  return [h ? `${h} hour${h > 1 ? 's' : ''}` : '', m ? `${m} min` : ''].filter(Boolean).join(' ');
}

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '?';

export const money = (n) => `৳${Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;

export const STATUS_LABEL = {
  confirmed: 'Confirmed',
  checked_in: 'Checked-in',
  completed: 'Completed',
  cancelled: 'Cancelled',
  no_show: 'No-show',
};

export const SEAT_LABEL = { available: 'Available', reserved: 'Reserved', occupied: 'Occupied', unavailable: 'Unavailable' };

/** Round the current time up to the next half hour, as 'HH:mm' */
export function nextHalfHour(d = new Date()) {
  let min = d.getHours() * 60 + d.getMinutes();
  min = Math.ceil((min + 1) / 30) * 30;
  if (min >= 24 * 60) min = 23 * 60 + 30;
  return `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
}

export function addMinutesToTime(t, add) {
  const [h, m] = t.split(':').map(Number);
  const min = Math.min(h * 60 + m + add, 23 * 60 + 59);
  return `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
}
