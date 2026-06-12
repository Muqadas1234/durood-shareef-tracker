import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { generateVerificationCode } from '@/lib/auth-helpers';
import { sendResetPasswordEmail } from '@/lib/mailer';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ success: false, error: 'Email address is required' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();

    // 1. Fetch user status
    const selectQuery = 'SELECT id, full_name, password_hash FROM public.users WHERE email = $1';
    const result = await pool.query(selectQuery, [cleanEmail]);

    // Secure design: If user doesn't exist, return success anyway to prevent email harvesting/enumeration
    if (result.rows.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'If the email is registered in our system, a 6-digit password reset code has been sent.'
      });
    }

    const user = result.rows[0];

    // Check if account registered via Google only (no password set)
    if (!user.password_hash) {
      return NextResponse.json({
        success: false,
        error: 'This account was registered using Google. Please log in with Google.'
      }, { status: 400 });
    }

    // 2. Generate reset code & expiry (15 mins)
    const resetCode = generateVerificationCode();
    const resetExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    // 3. Save to database
    const updateQuery = `
      UPDATE public.users 
      SET reset_token = $1, reset_expires = $2 
      WHERE id = $3
    `;
    await pool.query(updateQuery, [resetCode, resetExpires, user.id]);

    // 4. Send Reset Code via Email
    const emailSent = await sendResetPasswordEmail(cleanEmail, user.full_name, resetCode);
    if (!emailSent) {
      console.warn(`Failed to dispatch reset password email to ${cleanEmail}`);
    }

    return NextResponse.json({
      success: true,
      message: 'If the email is registered in our system, a 6-digit password reset code has been sent.'
    });

  } catch (err: unknown) {
    console.error('Forgot password error:', err);
    return NextResponse.json({ success: false, error: 'An unexpected forgot password error occurred' }, { status: 500 });
  }
}
