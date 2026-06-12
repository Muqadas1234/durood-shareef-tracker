import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { hashPassword, generateSalt, isValidPassword } from '@/lib/auth-helpers';
import { sendPasswordChangedEmail } from '@/lib/mailer';

export async function POST(request: Request) {
  try {
    const { email, code, newPassword } = await request.json();

    if (!email || !code || !newPassword) {
      return NextResponse.json({ success: false, error: 'Email, reset code, and new password are required' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();
    const cleanCode = code.trim();

    // 1. Password Complexity Check
    if (!isValidPassword(newPassword)) {
      return NextResponse.json({ success: false, error: 'Password must be at least 6 characters long' }, { status: 400 });
    }

    // 2. Fetch user
    const selectQuery = 'SELECT id, full_name, reset_token, reset_expires FROM public.users WHERE email = $1';
    const result = await pool.query(selectQuery, [cleanEmail]);

    if (result.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Invalid or expired reset session' }, { status: 400 });
    }

    const user = result.rows[0];

    // 3. Verify token code again
    if (!user.reset_token || user.reset_token !== cleanCode) {
      return NextResponse.json({ success: false, error: 'Invalid or expired reset session' }, { status: 400 });
    }

    // 4. Verify token expiry (15 mins)
    const expiresAt = new Date(user.reset_expires);
    if (Date.now() > expiresAt.getTime()) {
      return NextResponse.json({ success: false, error: 'Reset session has expired. Please request a new code.' }, { status: 400 });
    }

    // 5. Hash new password with a brand new salt
    const newSalt = generateSalt();
    const newHashedPassword = hashPassword(newPassword, newSalt);

    // 6. Update user credentials in database and clear reset token columns
    const updateQuery = `
      UPDATE public.users 
      SET password_hash = $1, password_salt = $2, reset_token = NULL, reset_expires = NULL 
      WHERE id = $3
    `;
    await pool.query(updateQuery, [newHashedPassword, newSalt, user.id]);

    // 7. Send Password Change Email notification
    const emailSent = await sendPasswordChangedEmail(cleanEmail, user.full_name);
    if (!emailSent) {
      console.warn(`Failed to dispatch password change confirmation email to ${cleanEmail}`);
    }

    return NextResponse.json({
      success: true,
      message: 'Password has been reset successfully. You can now log in with your new password.'
    });

  } catch (err: unknown) {
    console.error('Reset password error:', err);
    return NextResponse.json({ success: false, error: 'An unexpected reset password error occurred' }, { status: 500 });
  }
}
