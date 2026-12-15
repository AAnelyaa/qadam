'use strict';
const pool = require('./db');
const app = require('./app');
const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 3000);
let server;
async function start() {
  try {
    await pool.query('SELECT 1');
    server = app.listen(port, host, () => {
      console.log(`QADAM is ready at http://${host}:${port}`);
      console.log('Local admin: /admin.html');
    });
    server.on('error', (error) => { console.error('Server could not start:', error.message); process.exitCode = 1; pool.end(); });
  } catch (error) {
    console.error('PostgreSQL connection failed. Check .env, start PostgreSQL and run npm run db:init.');
    console.error(error.message);
    await pool.end();
    process.exitCode = 1;
  }
}
function stop() {
  if (!server) return;
  server.close(async () => { await pool.end(); process.exit(0); });
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
start();
