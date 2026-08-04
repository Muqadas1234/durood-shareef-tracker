import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { verifyToken } from '@/lib/auth-helpers';
import { cookies } from 'next/headers';

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    let token = '';

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else {
      const cookieStore = await cookies();
      token = cookieStore.get('session')?.value || '';
    }

    if (!token) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload || !payload.isAdmin) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const query = `
      SELECT id, email, full_name, created_at
      FROM public.users
      WHERE is_approved = FALSE AND is_verified = TRUE
      ORDER BY created_at ASC
    `;
    const result = await pool.query(query);

    return NextResponse.json({
      success: true,
      pendingUsers: result.rows
    });
  } catch (error) {
    console.error('Error fetching pending users:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
