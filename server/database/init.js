/**
 * Creates the database, tables and demo data in one step:
 *   npm run db:init
 * Uses the DB_* values from server/.env. Same result as running schema.sql then seed.sql in the mysql CLI.
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
process.env.TZ = process.env.APP_TZ || 'Asia/Dhaka';
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
    allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true',
  });
  const min = -new Date().getTimezoneOffset();
  const offset = `${min >= 0 ? '+' : '-'}${String(Math.floor(Math.abs(min) / 60)).padStart(2, '0')}:${String(Math.abs(min) % 60).padStart(2, '0')}`;
  await conn.query('SET time_zone = ?', [offset]); // seed dates (CURDATE) use local time
  const dbName = process.env.DB_NAME || 'study_hub';
  const swapDb = (sql) => sql.replace(/\bstudy_hub\b/g, dbName);
  for (const file of ['schema.sql', 'seed.sql']) {
    const sql = swapDb(fs.readFileSync(path.join(__dirname, file), 'utf8'));
    await conn.query(sql);
    console.log(`Ran ${file}`);
  }
  await conn.end();
  console.log(`Database "${dbName}" is ready. Demo password for every account: password123`);
})().catch((err) => {
  console.error('Database init failed:', err.message);
  process.exit(1);
});
