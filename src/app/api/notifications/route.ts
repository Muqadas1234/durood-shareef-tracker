import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth-helpers';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const user = getSessionFromRequest(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Get the user's last_notification_check
    const userRes = await pool.query('SELECT last_notification_check FROM public.users WHERE id = $1', [user.userId]);
    const lastCheck = userRes.rows[0]?.last_notification_check || new Date(0);

    // Get all notifications
    const notificationsRes = await pool.query(`
      SELECT 
        n.id, n.title, n.message, n.event_id, n.type, n.created_at,
        CASE WHEN n.created_at > $1 THEN true ELSE false END as is_unread
      FROM public.notifications n
      ORDER BY n.created_at DESC
      LIMIT 50
    `, [lastCheck]);

    const unreadCount = notificationsRes.rows.filter(n => n.is_unread).length;

    return NextResponse.json({ 
      success: true, 
      data: notificationsRes.rows,
      unreadCount 
    });
  } catch (err) {
    console.error('Error fetching notifications:', err);
    return NextResponse.json({ success: false, error: 'Failed to fetch notifications' }, { status: 500 });
  }
}

// POST to mark notifications as read
export async function POST(request: Request) {
  try {
    const user = getSessionFromRequest(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Update last_notification_check to NOW()
    await pool.query('UPDATE public.users SET last_notification_check = NOW() WHERE id = $1', [user.userId]);

    return NextResponse.json({ success: true, message: 'Notifications marked as read' });
  } catch (err) {
    console.error('Error marking notifications read:', err);
    return NextResponse.json({ success: false, error: 'Failed to mark read' }, { status: 500 });
  }
}
