'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const pool = require('../server/db');
async function initialise() {
  let connection;
  try {
    connection = await pool.connect();
    await connection.query('BEGIN');
    for (const name of ['schema.sql', 'seed.sql']) {
      const sql = await fs.readFile(path.join(__dirname, '..', 'database', name), 'utf8');
      await connection.query(sql);
    }
    await connection.query('COMMIT');
    console.log('QADAM tables and seed destinations are ready. Existing requests were preserved.');
  } catch (error) {
    if (connection) await connection.query('ROLLBACK');
    console.error('Database setup failed. Create the qadam database and check .env.');
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    if (connection) connection.release();
    await pool.end();
  }
}
initialise();
