const { Pool } = require('pg');
const config = require('../config');

let pool = null;

function setupDatabase() {
  if (!pool) {
    pool = new Pool(config.db);
  }
  return pool;
}

async function closeDatabase() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

module.exports = { setupDatabase, closeDatabase };