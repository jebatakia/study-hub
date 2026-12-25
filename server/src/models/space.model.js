const { pool } = require('../config/db');

const SELECT_SPACE = `
  SELECT s.*, u.name AS owner_name,
         COALESCE(r.avg_rating, 0) AS avg_rating, COALESCE(r.review_count, 0) AS review_count,
         COALESCE(st.seat_count, 0) AS seat_count
  FROM study_spaces s
  JOIN users u ON u.user_id = s.owner_id
  LEFT JOIN (SELECT space_id, ROUND(AVG(rating), 1) AS avg_rating, COUNT(*) AS review_count
             FROM reviews GROUP BY space_id) r ON r.space_id = s.space_id
  LEFT JOIN (SELECT space_id, COUNT(*) AS seat_count FROM seats GROUP BY space_id) st ON st.space_id = s.space_id`;

function parse(row) {
  if (!row) return null;
  let facilities = row.facilities;
  if (typeof facilities === 'string') {
    try { facilities = JSON.parse(facilities); } catch { facilities = []; }
  }
  return {
    ...row,
    facilities: facilities || [],
    price_per_hour: Number(row.price_per_hour),
    avg_rating: Number(row.avg_rating),
    review_count: Number(row.review_count),
    seat_count: Number(row.seat_count),
  };
}

async function list({ q, location, ownerId } = {}) {
  const where = [];
  const params = [];
  if (q) {
    where.push('(s.name LIKE ? OR s.location LIKE ?)');
    params.push(`%${q}%`, `%${q}%`);
  }
  if (location) {
    where.push('s.location LIKE ?');
    params.push(`%${location}%`);
  }
  if (ownerId) {
    where.push('s.owner_id = ?');
    params.push(ownerId);
  }
  const [rows] = await pool.query(
    `${SELECT_SPACE} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY s.created_at DESC`,
    params
  );
  return rows.map(parse);
}

async function findById(id) {
  const [rows] = await pool.query(`${SELECT_SPACE} WHERE s.space_id = ?`, [id]);
  return parse(rows[0]);
}

async function create(data) {
  const [result] = await pool.query(
    `INSERT INTO study_spaces (owner_id, name, location, description, open_time, close_time, price_per_hour, facilities)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [data.owner_id, data.name, data.location, data.description || null, data.open_time, data.close_time,
      data.price_per_hour || 0, JSON.stringify(data.facilities || [])]
  );
  return findById(result.insertId);
}

async function update(id, data) {
  await pool.query(
    `UPDATE study_spaces SET name = ?, location = ?, description = ?, open_time = ?, close_time = ?,
            price_per_hour = ?, facilities = ? WHERE space_id = ?`,
    [data.name, data.location, data.description || null, data.open_time, data.close_time,
      data.price_per_hour || 0, JSON.stringify(data.facilities || []), id]
  );
  return findById(id);
}

async function remove(id) {
  await pool.query('DELETE FROM study_spaces WHERE space_id = ?', [id]);
}

module.exports = { list, findById, create, update, remove };
