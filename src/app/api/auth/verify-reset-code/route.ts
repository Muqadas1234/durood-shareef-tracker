import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json({ success: false, error: 'Email and reset code are required' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();
    const cleanCode = code.trim();

    // 1. Fetch user token data
    const selectQuery = 'SELECT id, reset_token, reset_expires FROM public.users WHERE email = $1';
    const result = await pool.query(selectQuery, [cleanEmail]);

    if (result.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Invalid email or reset code' }, { status: 400 });
    }

    const user = result.rows[0];

    // 2. Match token code
    if (!user.reset_token || user.reset_token !== cleanCode) {
      return NextResponse.json({ success: false, error: 'Invalid reset code' }, { status: 400 });
    }

    // 3. Expiry check (15 mins)
    const expiresAt = new Date(user.reset_expires);
    if (Date.now() > expiresAt.getTime()) {
      return NextResponse.json({ success: false, error: 'Reset code has expired. Please request a new one.' }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: 'Reset code verified successfully. You can now set your new password.'
    });

  } catch (err: unknown) {
    console.error('Verify reset code error:', err);
    return NextResponse.json({ success: false, error: 'An unexpected verification error occurred' }, { status: 500 });
  }
}
