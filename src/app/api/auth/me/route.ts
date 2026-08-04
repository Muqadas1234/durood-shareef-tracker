import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { withLoginRequired } from '@/lib/auth-guards';
import { SessionPayload } from '@/lib/auth-helpers';

async function meHandler(
  request: Request,
  context: { params: Record<string, string>; user: SessionPayload }
) {
  try {
    const { userId } = context.user;

    const selectQuery = 'SELECT id, email, full_name, student_id, phone, is_admin, is_approved, created_at, last_login FROM public.users WHERE id = $1';
    const result = await pool.query(selectQuery, [userId]);

    if (result.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'User account not found' }, { status: 404 });
    }

    if (result.rows[0].is_approved === false) {
      // User access has been revoked. Clear their session cookie.
      const response = NextResponse.json({ success: false, error: 'Your access has been revoked.' }, { status: 401 });
      response.cookies.delete('session');
      return response;
    }

    return NextResponse.json({
      success: true,
      user: {
        id: result.rows[0].id,
        email: result.rows[0].email,
        fullName: result.rows[0].full_name,
        studentId: result.rows[0].student_id,
        phone: result.rows[0].phone,
        isAdmin: result.rows[0].email === 'anjumanghulamaneqalandar@gmail.com',
        createdAt: result.rows[0].created_at,
        lastLogin: result.rows[0].last_login
      }
    });

  } catch (err: unknown) {
    console.error('Fetch profile me error:', err);
    return NextResponse.json({ success: false, error: 'An unexpected profile retrieval error occurred' }, { status: 500 });
  }
}

export const GET = withLoginRequired(meHandler);
