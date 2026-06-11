import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// Database Table Name
const TABLE_NAME = 'public.durood_entries';

// Helper to analyze PostgreSQL database errors and return meaningful guidance
const getDatabaseErrorMessage = (err: unknown) => {
  if (!err || typeof err !== 'object') {
    return { type: 'generic_error', message: 'Unknown database error' };
  }
  const dbErr = err as Record<string, unknown>;
  const errCode = typeof dbErr.code === 'string' ? dbErr.code : '';
  const errMsg = typeof dbErr.message === 'string' ? dbErr.message : '';
  
  // Table missing (relation does not exist)
  if (errCode === '42P01' || (errMsg.includes('relation') && errMsg.includes('does not exist'))) {
    return {
      type: 'table_missing',
      message: 'Table "durood_entries" does not exist. Please run the schema.sql script in your PostgreSQL editor.'
    };
  }
  
  // Connection refused (server offline)
  if (errCode === 'ECONNREFUSED' || errMsg.includes('ECONNREFUSED') || errMsg.includes('connect')) {
    return {
      type: 'connection_refused',
      message: 'Connection Refused: PostgreSQL server is not running on localhost:5432. Please start your PostgreSQL service.'
    };
  }
  
  // Authentication failed (wrong password)
  if (errCode === '28P01' || errCode === '28000' || errMsg.includes('authentication failed')) {
    return {
      type: 'auth_failed',
      message: 'Authentication Failed: Database password or username is incorrect. Please verify credentials in .env.local.'
    };
  }
  
  // Database does not exist
  if (errCode === '3D000' || (errMsg.includes('database') && errMsg.includes('does not exist'))) {
    return {
      type: 'db_missing',
      message: 'Database Missing: Database "durood_Tracker" does not exist. Please create it in pgAdmin or your SQL client first.'
    };
  }
  
  return {
    type: 'generic_error',
    message: errMsg || 'Failed to connect to local PostgreSQL database.'
  };
};

// GET /api/durood - Fetches aggregated statistics for the dashboard
export async function GET() {
  try {
    // 1. Get Global summary
    const summaryQuery = `
      SELECT 
        COALESCE(SUM(count), 0)::bigint AS total_count,
        COUNT(id)::bigint AS total_submissions
      FROM ${TABLE_NAME};
    `;
    
    // 2. Get Country stats
    const countryQuery = `
      SELECT 
        country,
        SUM(count)::bigint AS total_count,
        COUNT(id)::bigint AS submissions
      FROM ${TABLE_NAME}
      GROUP BY country
      ORDER BY total_count DESC
      LIMIT 10;
    `;
    
    // 3. Get City stats
    const cityQuery = `
      SELECT 
        city,
        country,
        SUM(count)::bigint AS total_count,
        COUNT(id)::bigint AS submissions
      FROM ${TABLE_NAME}
      GROUP BY city, country
      ORDER BY total_count DESC
      LIMIT 15;
    `;

    // 4. Get Leaderboard stats
    const leaderboardQuery = `
      SELECT 
        name,
        country,
        city,
        SUM(count)::bigint AS total_count
      FROM ${TABLE_NAME}
      GROUP BY name, country, city
      ORDER BY total_count DESC
      LIMIT 10;
    `;

    // 5. Get Recent Entries
    const recentQuery = `
      SELECT 
        id,
        name,
        count,
        country,
        city,
        created_at
      FROM ${TABLE_NAME}
      ORDER BY created_at DESC
      LIMIT 20;
    `;

    // 6. Get Trend stats (Last 7 Days)
    const trendQuery = `
      SELECT 
        to_char(created_at, 'Mon DD') as date, 
        SUM(count)::bigint as count
      FROM ${TABLE_NAME}
      WHERE created_at >= NOW() - INTERVAL '7 days'
      GROUP BY to_char(created_at, 'Mon DD'), date_trunc('day', created_at)
      ORDER BY date_trunc('day', created_at) ASC;
    `;

    // 7. Get Daily Location Stats (with aggregated log details)
    const dailyLocationQuery = `
      SELECT 
        created_at::date::text as date,
        city,
        country,
        SUM(count)::bigint as total_count,
        COUNT(id)::bigint as submissions,
        string_agg(DISTINCT name, ', ') as reciters,
        json_agg(json_build_object(
          'name', name,
          'count', count,
          'created_at', created_at
        ) ORDER BY created_at DESC) as details
      FROM ${TABLE_NAME}
      GROUP BY created_at::date, city, country
      ORDER BY date DESC, total_count DESC
      LIMIT 500;
    `;

    // Execute queries in parallel using connection pool
    const [
      summaryResult,
      countryResult,
      cityResult,
      leaderboardResult,
      recentResult,
      trendResult,
      dailyLocationResult
    ] = await Promise.all([
      pool.query(summaryQuery),
      pool.query(countryQuery),
      pool.query(cityQuery),
      pool.query(leaderboardQuery),
      pool.query(recentQuery),
      pool.query(trendQuery),
      pool.query(dailyLocationQuery)
    ]);

    // Parse counts to numbers (pg returns bigint as strings)
    const total_count = Number(summaryResult.rows[0].total_count);
    const total_submissions = Number(summaryResult.rows[0].total_submissions);

    const countryData = countryResult.rows.map(r => ({
      country: r.country,
      total_count: Number(r.total_count),
      submissions: Number(r.submissions)
    }));

    const cityData = cityResult.rows.map(r => ({
      city: r.city,
      country: r.country,
      total_count: Number(r.total_count),
      submissions: Number(r.submissions)
    }));

    const leaderboard = leaderboardResult.rows.map(r => ({
      name: r.name,
      country: r.country,
      city: r.city,
      total_count: Number(r.total_count)
    }));

    const recentEntries = recentResult.rows.map(r => ({
      id: r.id,
      name: r.name,
      count: Number(r.count),
      country: r.country,
      city: r.city,
      created_at: r.created_at.toISOString()
    }));

    // If trend data is empty (no records in last 7 days), generate 7 empty days so chart displays nicely
    const trendData = trendResult.rows.map(r => ({
      date: r.date,
      count: Number(r.count)
    }));

    if (trendData.length === 0) {
      const today = new Date();
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(today.getDate() - i);
        trendData.push({
          date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          count: 0
        });
      }
    }

    const dailyLocationData = dailyLocationResult.rows.map(r => ({
      date: r.date,
      city: r.city,
      country: r.country,
      total_count: Number(r.total_count),
      submissions: Number(r.submissions),
      reciters: r.reciters || '',
      details: r.details || []
    }));

    return NextResponse.json({
      success: true,
      databaseReady: true,
      totalCount: total_count,
      totalSubmissions: total_submissions,
      countryData,
      cityData,
      leaderboard,
      recentEntries,
      trendData,
      dailyLocationData
    });

  } catch (err: unknown) {
    console.error('Database query error:', err);
    const dbErr = getDatabaseErrorMessage(err);
    return NextResponse.json({
      success: false,
      databaseReady: false,
      errorType: dbErr.type,
      error: dbErr.message
    }, { status: 200 }); // Status 200 so frontend handles the banner alerts gracefully
  }
}

// POST /api/durood - Inserts a new recitation count
export async function POST(request: Request) {
  try {
    const { name, count, country, city } = await request.json();

    // Validations
    if (!name || !name.trim()) {
      return NextResponse.json({ success: false, error: 'Name is required' }, { status: 400 });
    }
    const numCount = Number(count);
    if (isNaN(numCount) || numCount <= 0 || numCount > 100000) {
      return NextResponse.json({ success: false, error: 'Count must be a positive integer up to 100,000' }, { status: 400 });
    }
    if (!country || !country.trim() || !city || !city.trim()) {
      return NextResponse.json({ success: false, error: 'Country and City are required' }, { status: 400 });
    }

    const insertQuery = `
      INSERT INTO ${TABLE_NAME} (name, count, country, city)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, count, country, city, created_at;
    `;

    const values = [name.trim(), numCount, country.trim(), city.trim()];
    const result = await pool.query(insertQuery, values);
    const newRow = result.rows[0];

    return NextResponse.json({
      success: true,
      data: {
        id: newRow.id,
        name: newRow.name,
        count: Number(newRow.count),
        country: newRow.country,
        city: newRow.city,
        created_at: newRow.created_at.toISOString()
      }
    });

  } catch (err: unknown) {
    console.error('Database insert error:', err);
    const dbErr = getDatabaseErrorMessage(err);
    return NextResponse.json({
      success: false,
      error: dbErr.message
    }, { status: 400 });
  }
}
