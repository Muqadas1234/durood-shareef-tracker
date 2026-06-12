import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { withLoginRequired } from '@/lib/auth-guards';
import { SessionPayload } from '@/lib/auth-helpers';

async function updateProfileHandler(
  request: Request,
  context: { params: Record<string, string>; user: SessionPayload }
) {
  try {
    const { fullName } = await request.json();
    const { userId } = context.user;

    if (!fullName || !fullName.trim()) {
      return NextResponse.json(
        { success: false, error: 'Full name is required' },
        { status: 400 }
      );
    }

    // Update username in the database
    await pool.query(
      'UPDATE public.users SET full_name = $1 WHERE id = $2',
      [fullName.trim(), userId]
    );

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        fullName: fullName.trim()
      }
    });
  } catch (err: unknown) {
    console.error('Update profile error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to update profile details' },
      { status: 500 }
    );
  }
}

export const POST = withLoginRequired(updateProfileHandler);
