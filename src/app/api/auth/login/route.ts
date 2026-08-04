import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { hashPassword, signToken, verifyGoogleIdToken } from '@/lib/auth-helpers';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, isGoogle, full_name, googleIdToken } = body;

    // 1. Google OAuth login
    if (isGoogle) {
      let googleEmail = '';
      let googleName = '';

      if (googleIdToken) {
        const payload = await verifyGoogleIdToken(googleIdToken);
        if (!payload) {
          return NextResponse.json({ success: false, error: 'Invalid Google authentication token' }, { status: 401 });
        }
        googleEmail = payload.email;
        googleName = payload.name;
      } else {
        // Fallback for simulation / testing when not in production
        if (process.env.NODE_ENV === 'production') {
          return NextResponse.json({ success: false, error: 'Google ID token is required in production' }, { status: 400 });
        }
        googleEmail = email ? email.toLowerCase().trim() : 'google.user@gmail.com';
        googleName = full_name ? full_name.trim() : 'Google User';
      }

      // Find user
      const selectQuery = 'SELECT id, email, full_name, is_active, is_admin, is_approved FROM public.users WHERE email = $1';
      const selectResult = await pool.query(selectQuery, [googleEmail]);
      
      let user;
      
      if (selectResult.rows.length === 0) {
        // Auto-register google user
        const insertQuery = `
          INSERT INTO public.users (email, full_name, is_verified, is_active, is_approved)
          VALUES ($1, $2, TRUE, TRUE, FALSE)
          RETURNING id, email, full_name, is_admin, is_approved;
        `;
        const insertResult = await pool.query(insertQuery, [googleEmail, googleName]);
        user = insertResult.rows[0];
      } else {
        user = selectResult.rows[0];
      }

      // Check if approved by admin
      if (!user.is_approved && user.email !== 'anjumanghulamaneqalandar@gmail.com') {
        return NextResponse.json(
          { success: false, error: 'Your account is pending admin approval. Please wait for an email confirmation.' },
          { status: 403 }
        );
      }

      // Check if user account is deactivated
      if (!user.is_active) {
        return NextResponse.json(
          { success: false, error: 'Account has been deactivated. Please contact administration.' },
          { status: 403 }
        );
      }

      // Update last login
      await pool.query('UPDATE public.users SET last_login = NOW() WHERE id = $1', [user.id]);

      // Sign JWT session token
      const token = signToken({
        userId: user.id,
        email: user.email,
        isAdmin: user.email === 'anjumanghulamaneqalandar@gmail.com'
      });

      // Prepare response setting HttpOnly session cookie
      const response = NextResponse.json({
        success: true,
        message: 'Google login successful',
        user: {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          isAdmin: user.email === 'anjumanghulamaneqalandar@gmail.com'
        },
        token // Return token directly for mobile app Bearer authorization
      });

      const secureFlag = process.env.NODE_ENV === 'production' ? 'Secure;' : '';
      response.headers.append(
        'Set-Cookie',
        `session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 3600}; ${secureFlag}`
      );

      return response;
    }

    if (!email) {
      return NextResponse.json({ success: false, error: 'Email address is required' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();

    // 2. Standard Email/Password login
    if (!password) {
      return NextResponse.json({ success: false, error: 'Password is required' }, { status: 400 });
    }

    // Fetch user details
    const selectQuery = `
      SELECT id, email, password_hash, password_salt, full_name, is_verified, is_active, is_admin, is_approved 
      FROM public.users 
      WHERE email = $1
    `;
    const result = await pool.query(selectQuery, [cleanEmail]);

    if (result.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Invalid email or password' }, { status: 401 });
    }

    const dbUser = result.rows[0];

    // Check if account registered only via Google OAuth
    if (!dbUser.password_hash || !dbUser.password_salt) {
      return NextResponse.json(
        { success: false, error: 'Account was registered using Google. Please log in with Google.' },
        { status: 400 }
      );
    }

    // Validate Password
    const hashedPassword = hashPassword(password, dbUser.password_salt);
    if (hashedPassword !== dbUser.password_hash) {
      return NextResponse.json({ success: false, error: 'Invalid email or password' }, { status: 401 });
    }

    // Check if verified
    if (!dbUser.is_verified) {
      return NextResponse.json(
        { success: false, error: 'Email address is not verified. Please verify your email first.', requiresVerification: true },
        { status: 403 }
      );
    }

    // Check if approved by admin
    if (!dbUser.is_approved && dbUser.email !== 'anjumanghulamaneqalandar@gmail.com') {
      return NextResponse.json(
        { success: false, error: 'Your account is pending admin approval. Please wait for an email confirmation.' },
        { status: 403 }
      );
    }

    // Check if active
    if (!dbUser.is_active) {
      return NextResponse.json(
        { success: false, error: 'Account has been deactivated. Please contact administration.' },
        { status: 403 }
      );
    }

    // Update last login
    await pool.query('UPDATE public.users SET last_login = NOW() WHERE id = $1', [dbUser.id]);

    // Sign JWT session token
    const token = signToken({
      userId: dbUser.id,
      email: dbUser.email,
      isAdmin: dbUser.email === 'anjumanghulamaneqalandar@gmail.com'
    });

    const response = NextResponse.json({
      success: true,
      message: 'Login successful',
      user: {
        id: dbUser.id,
        email: dbUser.email,
        fullName: dbUser.full_name,
        isAdmin: dbUser.email === 'anjumanghulamaneqalandar@gmail.com'
      },
      token
    });

    const secureFlag = process.env.NODE_ENV === 'production' ? 'Secure;' : '';
    response.headers.append(
      'Set-Cookie',
      `session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 3600}; ${secureFlag}`
    );

    return response;

  } catch (err: unknown) {
    console.error('Login error:', err);
    return NextResponse.json({ success: false, error: 'An unexpected login error occurred' }, { status: 500 });
  }
}
