/**
 * Runs `npm run db:init` only when the database has no tables, so it is safe as a
 * pre-deploy command. Waits for a database that is still starting up.
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mysql = require('mysql2/promise');

async function hasTables() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'study_hub',
    allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true',
  });
  const [rows] = await conn.query('SHOW TABLES');
  await conn.end();
  return rows.length > 0;
}

(async () => {
  for (let attempt = 1; ; attempt += 1) {
    try {
      if (await hasTables()) return console.log('Database already has tables, skipping db:init');
      return require('./init');
    } catch (err) {
      if (attempt >= 30) throw err;
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
})().catch((err) => {
  console.error('Database check failed:', err.message);
  process.exit(1);
});
