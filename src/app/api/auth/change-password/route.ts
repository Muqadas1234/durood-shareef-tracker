import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { withLoginRequired } from '@/lib/auth-guards';
import { hashPassword, generateSalt, isValidPassword, SessionPayload } from '@/lib/auth-helpers';
import { sendPasswordChangedEmail } from '@/lib/mailer';

async function changePasswordHandler(
  request: Request,
  context: { params: Record<string, string>; user: SessionPayload }
) {
  try {
    const { currentPassword, newPassword } = await request.json();
    const { userId } = context.user;

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { success: false, error: 'Current password and new password are required' },
        { status: 400 }
      );
    }

    // 1. Password Complexity Check
    if (!isValidPassword(newPassword)) {
      return NextResponse.json(
        { success: false, error: 'New password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    // 2. Fetch user details
    const selectQuery = 'SELECT id, email, password_hash, password_salt, full_name FROM public.users WHERE id = $1';
    const result = await pool.query(selectQuery, [userId]);

    if (result.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'User account not found' }, { status: 404 });
    }

    const dbUser = result.rows[0];

    // 3. Check if account registered via Google only (no password set)
    if (!dbUser.password_hash || !dbUser.password_salt) {
      return NextResponse.json(
        { success: false, error: 'Password changes are not available for accounts registered via Google.' },
        { status: 400 }
      );
    }

    // 4. Verify Current Password
    const currentHashed = hashPassword(currentPassword, dbUser.password_salt);
    if (currentHashed !== dbUser.password_hash) {
      return NextResponse.json({ success: false, error: 'Current password is incorrect' }, { status: 400 });
    }

    // 5. Hash new password with a brand new salt
    const newSalt = generateSalt();
    const newHashed = hashPassword(newPassword, newSalt);

    // 6. Update user credentials in database
    const updateQuery = 'UPDATE public.users SET password_hash = $1, password_salt = $2 WHERE id = $3';
    await pool.query(updateQuery, [newHashed, newSalt, dbUser.id]);

    // 7. Send Notification Email
    const emailSent = await sendPasswordChangedEmail(dbUser.email, dbUser.full_name);
    if (!emailSent) {
      console.warn(`Failed to dispatch password change confirmation email to ${dbUser.email}`);
    }

    return NextResponse.json({
      success: true,
      message: 'Your password has been changed successfully. A confirmation email has been sent.'
    });

  } catch (err: unknown) {
    console.error('Change password error:', err);
    return NextResponse.json({ success: false, error: 'An unexpected change password error occurred' }, { status: 500 });
  }
}

export const POST = withLoginRequired(changePasswordHandler);
