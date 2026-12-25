require('dotenv').config();
// Booking dates and times are local (Bangladesh) time; set before anything reads the clock.
process.env.TZ = process.env.APP_TZ || 'Asia/Dhaka';

const http = require('http');
const app = require('./src/app');
const { initSocket } = require('./src/config/socket');
const { startBookingStatusJob } = require('./src/jobs/bookingStatus.job');
const { pool } = require('./src/config/db');

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);
initSocket(server);

pool
  .query('SELECT 1')
  .then(() => console.log('MySQL connected'))
  .catch((err) => console.error('MySQL connection failed:', err.message));

server.listen(PORT, () => {
  console.log(`Study Hub API running on http://localhost:${PORT}`);
  startBookingStatusJob();
});
