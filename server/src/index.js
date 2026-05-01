import app from './app.js';
import { env } from './config/env.js';
import { runSafeMigrations } from './db/migrations.js';
import { pool } from './db/pool.js';

async function startServer() {
  try {
    await pool.query('SELECT NOW()');
    await runSafeMigrations();
    app.listen(env.port, () => {
      console.log(`Campus Marketplace API listening on port ${env.port}`);
      console.log(`Connected to PostgreSQL database ${env.dbName}.`);
    });
  } catch (error) {
    console.error('Failed to start Campus Marketplace API.');
    console.error('Check that PostgreSQL is running and your server/.env values are correct.');
    console.error(error.message || error);
    process.exit(1);
  }
}

startServer();
