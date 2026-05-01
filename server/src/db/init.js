import pg from 'pg';
import { env } from '../config/env.js';
import { pool } from './pool.js';
import { seedDatabase } from './seed.js';

const { Client } = pg;

function escapeIdentifier(value) {
  return String(value).replace(/"/g, '""');
}

async function ensureDatabaseExists() {
  const adminClient = new Client({
    connectionString: env.adminDatabaseUrl,
  });

  await adminClient.connect();

  try {
    const result = await adminClient.query('SELECT 1 FROM pg_database WHERE datname = $1', [env.dbName]);

    if (result.rows.length === 0) {
      await adminClient.query(`CREATE DATABASE "${escapeIdentifier(env.dbName)}"`);
      console.log(`Created database ${env.dbName}.`);
    } else {
      console.log(`Database ${env.dbName} already exists.`);
    }
  } finally {
    await adminClient.end();
  }
}

async function initDatabase() {
  try {
    await ensureDatabaseExists();
    await seedDatabase();
    console.log('Campus Marketplace database is ready.');
  } catch (error) {
    console.error('Failed to initialize database:', error.message || error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

initDatabase();
