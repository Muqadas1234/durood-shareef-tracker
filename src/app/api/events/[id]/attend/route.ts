import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;

  try {
    const body = await request.json();
    const { name, city, members, feedback } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ success: false, error: 'Name is required' }, { status: 400 });
    }
    if (!city || !city.trim()) {
      return NextResponse.json({ success: false, error: 'City is required' }, { status: 400 });
    }

    const memberCount = parseInt(members, 10) || 1;

    // Check if event exists
    const eventCheck = await pool.query('SELECT id FROM public.events WHERE id = $1', [id]);
    if (eventCheck.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }

    const query = `
      INSERT INTO public.event_attendance (event_id, name, city, members, feedback)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id
    `;
    const values = [id, name.trim(), city.trim(), memberCount, feedback ? feedback.trim() : null];
    const result = await pool.query(query, values);

    return NextResponse.json({ success: true, attendanceId: result.rows[0].id });
  } catch (err: any) {
    console.error('Error recording event attendance:', err);
    return NextResponse.json({ success: false, error: 'Failed to submit attendance' }, { status: 500 });
  }
}
