import { pool } from './pool.js';

export async function runSafeMigrations() {
  await pool.query(`
    ALTER TABLE listings
    ADD COLUMN IF NOT EXISTS image_url TEXT NOT NULL DEFAULT ''
  `);
}
