// Time helpers. Dates are 'YYYY-MM-DD' and times 'HH:mm' or 'HH:mm:ss', all in local time (APP_TZ).

const pad = (n) => String(n).padStart(2, '0');

/** 'HH:mm[:ss]' -> minutes since midnight */
function toMinutes(t) {
  const [h, m] = String(t).split(':').map(Number);
  return h * 60 + m;
}

/** minutes -> 'HH:mm:00' */
function fromMinutes(min) {
  return `${pad(Math.floor(min / 60))}:${pad(min % 60)}:00`;
}

/** Normalise 'HH:mm' to 'HH:mm:00' */
function normTime(t) {
  return fromMinutes(toMinutes(t));
}

function todayStr(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function nowTimeStr(d = new Date()) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function addDays(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return todayStr(dt);
}

/** Local Date object for a booking date + time */
function toDate(dateStr, timeStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0);
}

/** Two slots overlap when aStart < bEnd AND aEnd > bStart */
function overlaps(aStart, aEnd, bStart, bEnd) {
  return toMinutes(aStart) < toMinutes(bEnd) && toMinutes(aEnd) > toMinutes(bStart);
}

function nowDateTimeStr(d = new Date()) {
  return `${todayStr(d)} ${nowTimeStr(d)}`;
}

module.exports = { toMinutes, fromMinutes, normTime, todayStr, nowTimeStr, addDays, toDate, overlaps, nowDateTimeStr };
