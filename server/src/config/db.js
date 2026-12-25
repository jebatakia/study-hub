const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'study_hub',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true, // DATE/TIME/DATETIME come back as strings (no timezone shifts)
  // Needed for MySQL 8+ password login without TLS; enable only on a private network.
  allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true',
});

/** '+06:00' for the app time zone (process.env.TZ is set in server.js before this file loads) */
function tzOffset() {
  const min = -new Date().getTimezoneOffset();
  const sign = min >= 0 ? '+' : '-';
  const abs = Math.abs(min);
  return `${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`;
}

// Make NOW(), CURDATE() and TIMESTAMP columns use the same local time as the app.
// The callback form works on the underlying (non-promise) connection.
pool.pool.on('connection', (conn) => {
  conn.query('SET time_zone = ?', [tzOffset()]);
});

module.exports = { pool, tzOffset };
