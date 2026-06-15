import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export const dynamic = 'force-dynamic'; // Prevent caching so status is always fresh

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    
    // Fetch published events
    const query = `
      SELECT 
        id, title, description, banner_image, 
        TO_CHAR(event_date, 'YYYY-MM-DD') as event_date,
        start_time, end_time, venue, organizer, contact_number,
        -- Calculate real-time status
        CASE
          WHEN ((event_date + start_time) AT TIME ZONE 'Asia/Karachi') > NOW() THEN 'upcoming'
          WHEN ((event_date + start_time) AT TIME ZONE 'Asia/Karachi') <= NOW() AND 
               ((event_date + end_time + CASE WHEN end_time <= start_time THEN INTERVAL '1 day' ELSE INTERVAL '0 day' END) AT TIME ZONE 'Asia/Karachi') > NOW() THEN 'live'
          ELSE 'completed'
        END as status
      FROM public.events
      WHERE is_published = TRUE
      ORDER BY event_date DESC, start_time DESC
      LIMIT $1
    `;
    
    const result = await pool.query(query, [limit]);
    
    return NextResponse.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Error fetching events:', err);
    return NextResponse.json({ success: false, error: 'Failed to fetch events' }, { status: 500 });
  }
}
