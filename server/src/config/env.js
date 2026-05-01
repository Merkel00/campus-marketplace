import dotenv from 'dotenv';

dotenv.config();

function getStringEnv(name, fallback = '') {
  const value = process.env[name];
  return value !== undefined && value !== '' ? value : fallback;
}

function getNumberEnv(name, fallback) {
  const value = process.env[name];
  if (value === undefined || value === '') {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
}

function parseDatabaseUrl() {
  if (!process.env.DATABASE_URL) {
    return null;
  }

  try {
    return new URL(process.env.DATABASE_URL);
  } catch (_error) {
    return null;
  }
}

const parsedDatabaseUrl = parseDatabaseUrl();

function buildDatabaseUrl() {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }

  const user = encodeURIComponent(getStringEnv('DB_USER', 'postgres'));
  const password = encodeURIComponent(getStringEnv('DB_PASSWORD', 'postgres'));
  const host = getStringEnv('DB_HOST', '127.0.0.1');
  const port = getNumberEnv('DB_PORT', 5432);
  const database = getStringEnv('DB_NAME', 'campus_marketplace');

  return `postgresql://${user}:${password}@${host}:${port}/${database}`;
}

function buildAdminDatabaseUrl() {
  if (process.env.ADMIN_DATABASE_URL) {
    return process.env.ADMIN_DATABASE_URL;
  }

  if (parsedDatabaseUrl) {
    parsedDatabaseUrl.pathname = '/postgres';
    return parsedDatabaseUrl.toString();
  }

  const user = encodeURIComponent(getStringEnv('DB_USER', 'postgres'));
  const password = encodeURIComponent(getStringEnv('DB_PASSWORD', 'postgres'));
  const host = getStringEnv('DB_HOST', '127.0.0.1');
  const port = getNumberEnv('DB_PORT', 5432);

  return `postgresql://${user}:${password}@${host}:${port}/postgres`;
}

function resolveDbName() {
  if (process.env.DB_NAME) {
    return process.env.DB_NAME;
  }

  if (parsedDatabaseUrl?.pathname) {
    return parsedDatabaseUrl.pathname.replace(/^\//, '') || 'campus_marketplace';
  }

  return 'campus_marketplace';
}

function resolveDbHost() {
  return process.env.DB_HOST || parsedDatabaseUrl?.hostname || '127.0.0.1';
}

function resolveDbPort() {
  return process.env.DB_PORT ? Number(process.env.DB_PORT) : Number(parsedDatabaseUrl?.port || 5432);
}

function resolveDbUser() {
  return process.env.DB_USER || parsedDatabaseUrl?.username || 'postgres';
}

function resolveDbPassword() {
  return process.env.DB_PASSWORD || parsedDatabaseUrl?.password || 'postgres';
}

export const env = {
  nodeEnv: getStringEnv('NODE_ENV', 'development'),
  port: getNumberEnv('PORT', 5001),
  clientUrl: getStringEnv('CLIENT_URL', 'http://localhost:5173'),
  dbHost: resolveDbHost(),
  dbPort: resolveDbPort(),
  dbName: resolveDbName(),
  dbUser: resolveDbUser(),
  dbPassword: resolveDbPassword(),
  databaseUrl: buildDatabaseUrl(),
  adminDatabaseUrl: buildAdminDatabaseUrl(),
  jwtSecret: getStringEnv('JWT_SECRET', 'dev_jwt_secret_for_local_only'),
  jwtExpiresIn: getStringEnv('JWT_EXPIRES_IN', '7d'),
};
