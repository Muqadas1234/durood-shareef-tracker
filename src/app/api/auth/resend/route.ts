import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { generateVerificationCode } from '@/lib/auth-helpers';
import { sendVerificationEmail } from '@/lib/mailer';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ success: false, error: 'Email is required' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();

    // 1. Fetch user detail
    const selectQuery = `
      SELECT id, full_name, is_verified, verification_expires 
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
      return NextResponse.json({ success: false, error: 'Email is already verified. You can log in.' }, { status: 400 });
    }

    // 3. Cooldown check (60 seconds)
    if (user.verification_expires) {
      const expiresAt = new Date(user.verification_expires).getTime();
      const generatedAt = expiresAt - 15 * 60 * 1000; // 15 mins ago
      const elapsedSeconds = Math.floor((Date.now() - generatedAt) / 1000);
      
      if (elapsedSeconds < 60) {
        const secondsLeft = 60 - elapsedSeconds;
        return NextResponse.json(
          { success: false, error: `Please wait ${secondsLeft} seconds before requesting a new code.` },
          { status: 429 } // Too Many Requests
        );
      }
    }

    // 4. Generate new code and expiry
    const newCode = generateVerificationCode();
    const newExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    // 5. Update DB
    const updateQuery = `
      UPDATE public.users 
      SET verification_code = $1, verification_expires = $2 
      WHERE id = $3
    `;
    await pool.query(updateQuery, [newCode, newExpiry, user.id]);

    // 6. Resend Email in background (non-blocking for fast API response)
    sendVerificationEmail(cleanEmail, user.full_name, newCode).then((emailSent) => {
      if (!emailSent) {
        console.warn(`Failed to dispatch verification email to ${cleanEmail}`);
      }
    }).catch((err) => {
      console.error(`Error sending verification email to ${cleanEmail}:`, err);
    });

    return NextResponse.json({
      success: true,
      message: 'A new 6-digit verification code has been sent to your email.'
    });

  } catch (err: unknown) {
    console.error('Resend error:', err);
    return NextResponse.json({ success: false, error: 'An unexpected resend error occurred' }, { status: 500 });
  }
}
