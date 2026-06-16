import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { withAdminLoginRequired } from '@/lib/auth-guards';

async function listEventAttendanceHandler(
  request: Request,
  context: { params: Record<string, string>; user: any }
) {
  const { id } = context.params;

  try {
    // Check if event exists
    const eventResult = await pool.query('SELECT title, event_date, venue FROM public.events WHERE id = $1', [id]);
    if (eventResult.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }

    const event = eventResult.rows[0];

    // Fetch attendance list
    const query = `
      SELECT 
        id, name, phone, city, members, transport_required, accommodation_required, feedback,
        TO_CHAR(created_at, 'YYYY-MM-DD HH24:MI:SS') as created_at
      FROM public.event_attendance
      WHERE event_id = $1
      ORDER BY created_at DESC
    `;
    const result = await pool.query(query, [id]);

    // Calculate totals
    const totalAttendees = result.rows.reduce((sum, row) => sum + (row.members || 1), 0);
    const individualSubmissions = result.rows.length;

    return NextResponse.json({
      success: true,
      data: {
        event: {
          id,
          title: event.title,
          event_date: event.event_date,
          venue: event.venue
        },
        attendance: result.rows,
        totalAttendees,
        individualSubmissions
      }
    });
  } catch (err: any) {
    console.error('Error fetching event attendance for admin:', err);
    return NextResponse.json({ success: false, error: 'Failed to fetch event attendance' }, { status: 500 });
  }
}

export const GET = withAdminLoginRequired(listEventAttendanceHandler);
