import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth-helpers';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const user = getSessionFromRequest(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json({ success: false, error: 'Token is required' }, { status: 400 });
    }

    // Save token to database
    await pool.query(
      'UPDATE public.users SET expo_push_token = $1 WHERE id = $2',
      [token, user.userId]
    );

    return NextResponse.json({ success: true, message: 'Push token updated successfully' });
  } catch (err) {
    console.error('Error saving push token:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to update push token' },
      { status: 500 }
    );
  }
}
