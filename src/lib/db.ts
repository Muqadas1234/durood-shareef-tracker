import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;

if (!connectionString && typeof window === 'undefined') {
  console.warn(
    '⚠️ DATABASE_URL is missing in environment variables. ' +
    'Please verify that your .env.local file is configured correctly.'
  );
}

// Check if connecting to localhost or a remote database
const isLocal = !connectionString || connectionString.includes('localhost') || connectionString.includes('127.0.0.1');

// Create connection pool
export const pool = new Pool({
  connectionString,
  ssl: isLocal ? false : { rejectUnauthorized: false },
  max: 20,
  idleTimeoutMillis: 15000,
  connectionTimeoutMillis: 15000 // 15 seconds timeout to allow serverless DB to wake up
});

// Catch pool errors to prevent process terminations
pool.on('error', (err) => {
  console.error('Unexpected database pool error:', err);
});

