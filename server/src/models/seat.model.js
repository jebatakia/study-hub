const { pool } = require('../config/db');

async function listBySpace(spaceId) {
  const [rows] = await pool.query(
    'SELECT * FROM seats WHERE space_id = ? ORDER BY LEFT(seat_number, 1), LENGTH(seat_number), seat_number',
    [spaceId]
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query(
    `SELECT se.*, sp.owner_id, sp.name AS space_name
     FROM seats se JOIN study_spaces sp ON sp.space_id = se.space_id WHERE se.seat_id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function create(spaceId, seatNumber, status = 'available') {
  const [result] = await pool.query(
    'INSERT INTO seats (space_id, seat_number, status) VALUES (?, ?, ?)',
    [spaceId, seatNumber, status]
  );
  return findById(result.insertId);
}

async function update(id, fields) {
  const keys = Object.keys(fields);
  if (keys.length) {
    const sets = keys.map((k) => `${k} = ?`).join(', ');
    await pool.query(`UPDATE seats SET ${sets} WHERE seat_id = ?`, [...keys.map((k) => fields[k]), id]);
  }
  return findById(id);
}

async function setStatus(id, status, conn = pool) {
  await conn.query('UPDATE seats SET status = ? WHERE seat_id = ?', [status, id]);
}

async function remove(id) {
  await pool.query('DELETE FROM seats WHERE seat_id = ?', [id]);
}

module.exports = { listBySpace, findById, create, update, setStatus, remove };
