'use strict';
const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
const { Pool } = require('pg');
// node-postgres reads PGHOST, PGPORT, PGDATABASE, PGUSER and PGPASSWORD from .env.
const pool = new Pool({ max: 10, connectionTimeoutMillis: 4000, idleTimeoutMillis: 10000 });
pool.on('error', (error) => console.error('Unexpected database connection error:', error));
module.exports = pool;
