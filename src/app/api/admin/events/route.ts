import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { withAdminLoginRequired } from '@/lib/auth-guards';

async function sendExpoPushNotifications(title: string, message: string) {
  try {
    // 1. Get all expo push tokens from DB
    const res = await pool.query('SELECT expo_push_token FROM public.users WHERE expo_push_token IS NOT NULL');
    const tokens = res.rows.map(r => r.expo_push_token).filter(Boolean);

    if (tokens.length === 0) {
      console.log('No registered expo push tokens found.');
      return;
    }

    // 2. Prepare notification payloads
    const payloads = tokens.map(token => ({
      to: token,
      sound: 'default',
      title,
      body: message,
      priority: 'high',
      channelId: 'default',
    }));

    // 3. Send to Expo Push API in chunks of 100
    const chunkSize = 100;
    for (let i = 0; i < payloads.length; i += chunkSize) {
      const chunk = payloads.slice(i, i + chunkSize);
      const response = await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Accept-Encoding': 'gzip, deflate',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(chunk),
      });
      const data = await response.json();
      console.log('Expo Push response chunk:', data);
    }
  } catch (err) {
    console.error('Expo Push API error:', err);
  }
}

async function listEventsHandler() {
  try {
    const query = `
      SELECT 
        id, title, description, banner_image, 
        TO_CHAR(event_date, 'YYYY-MM-DD') as event_date,
        start_time, end_time, venue, organizer, contact_number, is_published,
        CASE
          WHEN (event_date + start_time) > NOW() THEN 'upcoming'
          WHEN (event_date + start_time) <= NOW() AND (event_date + end_time) > NOW() THEN 'live'
          ELSE 'completed'
        END as status,
        created_at
      FROM public.events
      ORDER BY created_at DESC
    `;
    const result = await pool.query(query);
    return NextResponse.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Error fetching admin events:', err);
    return NextResponse.json({ success: false, error: 'Failed to fetch events' }, { status: 500 });
  }
}

async function createEventHandler(request: Request) {
  try {
    const body = await request.json();
    const { title, description, banner_image, event_date, start_time, end_time, venue, organizer, contact_number, is_published } = body;

    const query = `
      INSERT INTO public.events 
        (title, description, banner_image, event_date, start_time, end_time, venue, organizer, contact_number, is_published)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING id
    `;
    const values = [title, description, banner_image, event_date, start_time, end_time, venue, organizer, contact_number, is_published || false];
    
    const result = await pool.query(query, values);
    const eventId = result.rows[0].id;

    if (is_published) {
      // Create notification
      const message = `Tap to view details for ${title}`;
      await pool.query(
        `INSERT INTO public.notifications (title, message, event_id, type) VALUES ($1, $2, $3, $4)`,
        ['📢 New Event Announced', message, eventId, 'event_announcement']
      );
      // Broadcast via Expo Push Notifications
      await sendExpoPushNotifications('📢 New Event Announced', message);
    }

    return NextResponse.json({ success: true, message: 'Event created successfully' });
  } catch (err) {
    console.error('Error creating event:', err);
    return NextResponse.json({ success: false, error: 'Failed to create event' }, { status: 500 });
  }
}

async function updateEventHandler(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ success: false, error: 'Event ID required' }, { status: 400 });

    const body = await request.json();
    const { title, description, banner_image, event_date, start_time, end_time, venue, organizer, contact_number, is_published } = body;

    const query = `
      UPDATE public.events 
      SET title = $1, description = $2, banner_image = $3, event_date = $4, start_time = $5, end_time = $6, venue = $7, organizer = $8, contact_number = $9, is_published = $10, updated_at = NOW()
      WHERE id = $11
      RETURNING is_published
    `;
    const values = [title, description, banner_image, event_date, start_time, end_time, venue, organizer, contact_number, is_published || false, id];
    
    // Check old publish state to see if we just published it
    const oldEvent = await pool.query(`SELECT is_published FROM public.events WHERE id = $1`, [id]);
    const wasPublished = oldEvent.rows[0]?.is_published;

    await pool.query(query, values);

    // If it just got published for the first time
    if (is_published && !wasPublished) {
      const message = `Tap to view details for ${title}`;
      await pool.query(
        `INSERT INTO public.notifications (title, message, event_id, type) VALUES ($1, $2, $3, $4)`,
        ['📢 Event Published', message, id, 'event_announcement']
      );
      await sendExpoPushNotifications('📢 Event Published', message);
    }

    return NextResponse.json({ success: true, message: 'Event updated successfully' });
  } catch (err) {
    console.error('Error updating event:', err);
    return NextResponse.json({ success: false, error: 'Failed to update event' }, { status: 500 });
  }
}

async function deleteEventHandler(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ success: false, error: 'Event ID required' }, { status: 400 });

    await pool.query(`DELETE FROM public.events WHERE id = $1`, [id]);
    return NextResponse.json({ success: true, message: 'Event deleted successfully' });
  } catch (err) {
    console.error('Error deleting event:', err);
    return NextResponse.json({ success: false, error: 'Failed to delete event' }, { status: 500 });
  }
}

export const GET = withAdminLoginRequired(listEventsHandler);
export const POST = withAdminLoginRequired(createEventHandler);
export const PUT = withAdminLoginRequired(updateEventHandler);
export const DELETE = withAdminLoginRequired(deleteEventHandler);
