import { NextResponse } from 'next/server';
import { sendSupportEmail } from '@/lib/mailer';

/**
 * POST /api/support
 * Processes support inquiry form submissions and sends an email report to administration.
 */
export async function POST(request: Request) {
  try {
    const { name, email, message } = await request.json();

    if (!name || !email || !message) {
      return NextResponse.json(
        { success: false, error: 'Missing name, email, or message parameters.' },
        { status: 400 }
      );
    }

    const success = await sendSupportEmail(name.trim(), email.trim(), message.trim());

    if (!success) {
      return NextResponse.json(
        { success: false, error: 'Internal mail server error. Please try again later.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Support message dispatched successfully.'
    });

  } catch (err: unknown) {
    console.error('Support API route error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to process support request.' },
      { status: 500 }
    );
  }
}
