const { pool } = require('../config/db');

const SELECT_BOOKING = `
  SELECT b.*, se.seat_number, se.space_id, sp.name AS space_name, sp.location AS space_location,
         sp.owner_id, sp.price_per_hour, u.name AS student_name, u.email AS student_email
  FROM bookings b
  JOIN seats se ON se.seat_id = b.seat_id
  JOIN study_spaces sp ON sp.space_id = se.space_id
  JOIN users u ON u.user_id = b.user_id`;

function parse(row) {
  return row ? { ...row, price_per_hour: Number(row.price_per_hour) } : null;
}

async function findById(id, conn = pool) {
  const [rows] = await conn.query(`${SELECT_BOOKING} WHERE b.booking_id = ?`, [id]);
  return parse(rows[0]);
}

async function listByUser(userId) {
  const [rows] = await pool.query(
    `${SELECT_BOOKING} WHERE b.user_id = ? ORDER BY b.booking_date DESC, b.start_time DESC`,
    [userId]
  );
  return rows.map(parse);
}

async function listForOwner(ownerId, { fromDate, spaceId } = {}) {
  const params = [ownerId];
  let extra = '';
  if (fromDate) {
    extra += ' AND b.booking_date >= ?';
    params.push(fromDate);
  }
  if (spaceId) {
    extra += ' AND sp.space_id = ?';
    params.push(spaceId);
  }
  const [rows] = await pool.query(
    `${SELECT_BOOKING} WHERE sp.owner_id = ?${extra} ORDER BY b.booking_date ASC, b.start_time ASC`,
    params
  );
  return rows.map(parse);
}

/** Active bookings (confirmed / checked_in) of the seats of one space on one date */
async function activeForSpaceOnDate(spaceId, date) {
  const [rows] = await pool.query(
    `SELECT b.booking_id, b.seat_id, b.user_id, b.start_time, b.end_time, b.status
     FROM bookings b JOIN seats se ON se.seat_id = b.seat_id
     WHERE se.space_id = ? AND b.booking_date = ? AND b.status IN ('confirmed','checked_in')`,
    [spaceId, date]
  );
  return rows;
}

async function updateStatus(id, status, extra = {}, conn = pool) {
  const fields = { status, ...extra };
  const keys = Object.keys(fields);
  await conn.query(
    `UPDATE bookings SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE booking_id = ?`,
    [...keys.map((k) => fields[k]), id]
  );
}

async function countFutureForSeat(seatId, today, nowTime) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS n FROM bookings WHERE seat_id = ? AND status IN ('confirmed','checked_in')
       AND (booking_date > ? OR (booking_date = ? AND end_time > ?))`,
    [seatId, today, today, nowTime]
  );
  return Number(rows[0].n);
}

async function hasCompletedAtSpace(userId, spaceId) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS n FROM bookings b JOIN seats se ON se.seat_id = b.seat_id
     WHERE b.user_id = ? AND se.space_id = ? AND b.status = 'completed'`,
    [userId, spaceId]
  );
  return Number(rows[0].n) > 0;
}

module.exports = {
  findById, listByUser, listForOwner, activeForSpaceOnDate, updateStatus, countFutureForSeat, hasCompletedAtSpace,
};
