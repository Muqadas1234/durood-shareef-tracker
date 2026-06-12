import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { hashPassword, generateSalt, generateVerificationCode, isValidEmail, isValidPassword } from '@/lib/auth-helpers';
import { sendVerificationEmail } from '@/lib/mailer';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, full_name, student_id, phone, isGoogle, googleIdToken } = body;

    // 1. Validate Email
    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ success: false, error: 'A valid email address is required' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();
    const name = full_name ? full_name.trim() : 'User';

    // 2. Check if user already exists
    const userExistsQuery = 'SELECT id, is_verified FROM public.users WHERE email = $1';
    const checkResult = await pool.query(userExistsQuery, [cleanEmail]);
    
    if (checkResult.rows.length > 0) {
      return NextResponse.json({ success: false, error: 'Email is already registered' }, { status: 400 });
    }

    // 3. Handle Google OAuth Signup
    if (isGoogle) {
      // Create verified user directly with null password fields
      const insertQuery = `
        INSERT INTO public.users (email, full_name, is_verified, is_active)
        VALUES ($1, $2, TRUE, TRUE)
        RETURNING id, email, full_name;
      `;
      const result = await pool.query(insertQuery, [cleanEmail, name]);
      return NextResponse.json({
        success: true,
        message: 'Google signup completed successfully.',
        user: result.rows[0]
      });
    }

    // 4. Validate Password for standard signup (min 6 characters, must contain letters, numbers, and symbols)
    const hasLetter = /[a-zA-Z]/.test(password || '');
    const hasNumber = /\d/.test(password || '');
    const hasSymbol = /[^a-zA-Z\d]/.test(password || '');
    if (!password || password.length < 6 || !hasLetter || !hasNumber || !hasSymbol) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters and contain letters, numbers, and symbols.' },
        { status: 400 }
      );
    }

    // 5. Hash Password & Generate Salt
    const salt = generateSalt();
    const hashedPassword = hashPassword(password, salt);
    
    // 6. Generate Verification Code & Expiry (15 minutes)
    const verificationCode = generateVerificationCode();
    const verificationExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    // 7. Save user to database
    const insertQuery = `
      INSERT INTO public.users (
        email, password_hash, password_salt, full_name, 
        student_id, phone, verification_code, verification_expires, is_verified
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, FALSE)
      RETURNING id, email, full_name;
    `;
    const values = [
      cleanEmail,
      hashedPassword,
      salt,
      name,
      student_id ? student_id.trim() : null,
      phone ? phone.trim() : null,
      verificationCode,
      verificationExpires
    ];
    
    const result = await pool.query(insertQuery, values);

    // 8. Send Verification Code via Email in background (non-blocking for fast API response)
    sendVerificationEmail(cleanEmail, name, verificationCode).then((emailSent) => {
      if (!emailSent) {
        console.warn(`Failed to dispatch verification email to ${cleanEmail}`);
      }
    }).catch((err) => {
      console.error(`Error sending verification email to ${cleanEmail}:`, err);
    });

    return NextResponse.json({
      success: true,
      message: 'Registration successful. Please verify your email with the 6-digit code sent to your inbox.',
      user: result.rows[0]
    });

  } catch (err: unknown) {
    console.error('Signup error:', err);
    return NextResponse.json({ success: false, error: 'An unexpected signup error occurred' }, { status: 500 });
  }
}
