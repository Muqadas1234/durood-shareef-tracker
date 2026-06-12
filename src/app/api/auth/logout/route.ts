import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const response = NextResponse.json({
      success: true,
      message: 'Logout successful'
    });

    // Overwrite the cookie with an expired max-age to delete it
    response.headers.append(
      'Set-Cookie',
      'session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0;'
    );

    return response;
  } catch (err: unknown) {
    console.error('Logout error:', err);
    return NextResponse.json({ success: false, error: 'An unexpected logout error occurred' }, { status: 500 });
  }
}
