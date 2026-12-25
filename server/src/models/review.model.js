const { pool } = require('../config/db');

const SELECT_REVIEW = `
  SELECT r.*, u.name AS user_name, sp.name AS space_name
  FROM reviews r JOIN users u ON u.user_id = r.user_id JOIN study_spaces sp ON sp.space_id = r.space_id`;

async function listBySpace(spaceId) {
  const [rows] = await pool.query(`${SELECT_REVIEW} WHERE r.space_id = ? ORDER BY r.created_at DESC`, [spaceId]);
  return rows;
}

async function listAll() {
  const [rows] = await pool.query(`${SELECT_REVIEW} ORDER BY r.created_at DESC`);
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query(`${SELECT_REVIEW} WHERE r.review_id = ?`, [id]);
  return rows[0] || null;
}

async function create({ user_id, space_id, rating, comment }) {
  const [result] = await pool.query(
    'INSERT INTO reviews (user_id, space_id, rating, comment) VALUES (?, ?, ?, ?)',
    [user_id, space_id, rating, comment || null]
  );
  return findById(result.insertId);
}

async function update(id, { rating, comment }) {
  await pool.query('UPDATE reviews SET rating = ?, comment = ? WHERE review_id = ?', [rating, comment || null, id]);
  return findById(id);
}

async function remove(id) {
  await pool.query('DELETE FROM reviews WHERE review_id = ?', [id]);
}

module.exports = { listBySpace, listAll, findById, create, update, remove };
