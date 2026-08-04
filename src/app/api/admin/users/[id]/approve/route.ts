import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { verifyToken } from '@/lib/auth-helpers';
import { cookies } from 'next/headers';
import { sendApprovalEmail } from '@/lib/mailer';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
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

    const userId = id;
    if (!userId) {
      return NextResponse.json({ success: false, error: 'User ID is required' }, { status: 400 });
    }

    // Check if user exists
    const userQuery = 'SELECT id, email, full_name, is_approved FROM public.users WHERE id = $1';
    const userResult = await pool.query(userQuery, [userId]);

    if (userResult.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    const user = userResult.rows[0];

    if (user.is_approved) {
      return NextResponse.json({ success: false, error: 'User is already approved' }, { status: 400 });
    }

    // Approve the user
    await pool.query('UPDATE public.users SET is_approved = TRUE WHERE id = $1', [userId]);

    // Send approval email
    try {
      await sendApprovalEmail(user.email, user.full_name);
    } catch (err) {
      console.error('Error sending approval email:', err);
      // We still return success since DB update worked
    }

    return NextResponse.json({
      success: true,
      message: 'User approved successfully'
    });
  } catch (error) {
    console.error('Error approving user:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
