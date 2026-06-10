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
  // Disable SSL for local connections, but enable it for cloud databases (like Neon)
  ssl: isLocal ? false : { rejectUnauthorized: false },
  // Connection limits
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000
});
