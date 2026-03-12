const { setupDatabase } = require('../utils/db');
const logger = require('../utils/logger');

async function migrate() {
  const pool = setupDatabase();
  try {
    logger.info('Running migration: 01_add_tags_and_status');
    
    // Add tags and status columns to products table
    await pool.query(`
      ALTER TABLE products 
      ADD COLUMN IF NOT EXISTS tags TEXT[],
      ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending_approval';
    `);

    // Ensure status column is initialized for existing rows if any
    await pool.query(`
      UPDATE products SET status = 'pending_approval' WHERE status IS NULL;
    `);

    logger.info('Migration 01_add_tags_and_status completed.');
    process.exit(0);
  } catch (err) {
    logger.error('Migration failed:', err);
    process.exit(1);
  }
}

migrate();
