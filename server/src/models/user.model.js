const { pool } = require('../config/db');

const PUBLIC_FIELDS = 'user_id, name, email, role, is_active, created_at, updated_at';

async function findById(id) {
  const [rows] = await pool.query(`SELECT ${PUBLIC_FIELDS} FROM users WHERE user_id = ?`, [id]);
  return rows[0] || null;
}

async function findByEmailWithPassword(email) {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0] || null;
}

async function findPasswordHash(id) {
  const [rows] = await pool.query('SELECT password FROM users WHERE user_id = ?', [id]);
  return rows[0] ? rows[0].password : null;
}

async function create({ name, email, password, role }) {
  const [result] = await pool.query(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
    [name, email, password, role]
  );
  return findById(result.insertId);
}

async function update(id, fields) {
  const keys = Object.keys(fields);
  if (!keys.length) return findById(id);
  const sets = keys.map((k) => `${k} = ?`).join(', ');
  await pool.query(`UPDATE users SET ${sets} WHERE user_id = ?`, [...keys.map((k) => fields[k]), id]);
  return findById(id);
}

async function list({ q, role } = {}) {
  const where = [];
  const params = [];
  if (q) {
    where.push('(name LIKE ? OR email LIKE ?)');
    params.push(`%${q}%`, `%${q}%`);
  }
  if (role) {
    where.push('role = ?');
    params.push(role);
  }
  const [rows] = await pool.query(
    `SELECT ${PUBLIC_FIELDS} FROM users ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC`,
    params
  );
  return rows;
}

module.exports = { findById, findByEmailWithPassword, findPasswordHash, create, update, list };
