import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { sendWelcomeEmail } from '@/lib/mailer';

export async function POST(request: Request) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json({ success: false, error: 'Email and verification code are required' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();
    const cleanCode = code.trim();

    // 1. Fetch user status and code expiration details
    const selectQuery = `
      SELECT id, full_name, verification_code, verification_expires, is_verified 
      FROM public.users 
      WHERE email = $1
    `;
    const result = await pool.query(selectQuery, [cleanEmail]);

    if (result.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'User account not found' }, { status: 400 });
    }

    const user = result.rows[0];

    // 2. Already verified check
    if (user.is_verified) {
      return NextResponse.json({ success: true, message: 'Email is already verified. You can log in.' });
    }

    // 3. Match code
    if (user.verification_code !== cleanCode) {
      return NextResponse.json({ success: false, error: 'Invalid verification code' }, { status: 400 });
    }

    // 4. Check expiration (15 mins)
    const expiresAt = new Date(user.verification_expires);
    if (Date.now() > expiresAt.getTime()) {
      return NextResponse.json(
        { success: false, error: 'Verification code has expired. Please request a new one.' },
        { status: 400 }
      );
    }

    // 5. Success: Mark verified and clear verification code columns
    const updateQuery = `
      UPDATE public.users 
      SET is_verified = TRUE, verification_code = NULL, verification_expires = NULL 
      WHERE id = $1
    `;
    await pool.query(updateQuery, [user.id]);

    // 6. Send Welcome Email (awaited for serverless compatibility)
    try {
      const emailSent = await sendWelcomeEmail(cleanEmail, user.full_name);
      if (!emailSent) {
        console.warn(`Failed to dispatch welcome email to ${cleanEmail}`);
      }
    } catch (err) {
      console.error(`Error sending welcome email to ${cleanEmail}:`, err);
    }

    return NextResponse.json({
      success: true,
      message: 'Email verified successfully! Your account is now pending admin approval. You will receive an email once approved.'
    });

  } catch (err: unknown) {
    console.error('Verification error:', err);
    return NextResponse.json({ success: false, error: 'An unexpected verification error occurred' }, { status: 500 });
  }
}
