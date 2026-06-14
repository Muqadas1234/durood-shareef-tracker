import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;

  try {
    const query = `
      SELECT 
        id, title, description, banner_image, 
        TO_CHAR(event_date, 'YYYY-MM-DD') as event_date,
        start_time, end_time, venue, organizer, contact_number,
        CASE
          WHEN ((event_date + start_time) AT TIME ZONE 'Asia/Karachi') > NOW() THEN 'upcoming'
          WHEN ((event_date + start_time) AT TIME ZONE 'Asia/Karachi') <= NOW() AND 
               ((event_date + end_time + CASE WHEN end_time <= start_time THEN INTERVAL '1 day' ELSE INTERVAL '0 day' END) AT TIME ZONE 'Asia/Karachi') > NOW() THEN 'live'
          ELSE 'completed'
        END as status
      FROM public.events
      WHERE id = $1 AND is_published = TRUE
    `;
    
    const result = await pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Error fetching event details:', err);
    return NextResponse.json({ success: false, error: 'Failed to fetch event details' }, { status: 500 });
  }
}
