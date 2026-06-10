import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;

if (!connectionString && typeof window === 'undefined') {
  console.warn(
    '⚠️ DATABASE_URL is missing in environment variables. ' +
    'Please verify that your .env.local file is configured correctly.'
  );
}

// Create connection pool
export const pool = new Pool({
  connectionString,
  // Disable SSL for local connections to avoid handshake errors
  ssl: false,
  // Connection limits
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000
});
