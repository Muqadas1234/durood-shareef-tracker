import nodemailer from 'nodemailer';

const SMTP_USER = 'anjumanghulamaneqalandar@gmail.com';
const SMTP_PASS = process.env.GMAIL_APP_PASSWORD;

// Create SMTP Transporter
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true, // Using SSL
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});

// Check SMTP configuration
if (!SMTP_PASS && typeof window === 'undefined') {
  console.warn(
    '⚠️ GMAIL_APP_PASSWORD is missing in environment variables. ' +
    'Email dispatching will fail. Please add it to your .env.local file.'
  );
}

const EMAIL_TEMPLATE_LAYOUT = (title: string, contentHtml: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: #f8fafc;
      margin: 0;
      padding: 0;
      color: #1e293b;
    }
    .container {
      max-width: 600px;
      margin: 40px auto;
      background: #ffffff;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      border: 1px solid #e2e8f0;
    }
    .header {
      background-color: #064e3b;
      padding: 30px;
      text-align: center;
    }
    .header h1 {
      color: #ffffff;
      font-size: 24px;
      margin: 0;
      font-weight: 800;
      letter-spacing: 0.5px;
    }
    .body {
      padding: 40px;
      line-height: 1.6;
    }
    .body h2 {
      font-size: 18px;
      margin-top: 0;
      color: #0f172a;
    }
    .code-container {
      background-color: #f1f5f9;
      border: 1px dashed #059669;
      border-radius: 12px;
      padding: 20px;
      text-align: center;
      margin: 25px 0;
    }
    .code {
      font-size: 32px;
      font-weight: 900;
      color: #059669;
      letter-spacing: 6px;
      margin: 0;
    }
    .footer {
      background-color: #f8fafc;
      padding: 20px;
      text-align: center;
      font-size: 12px;
      color: #64748b;
      border-top: 1px solid #e2e8f0;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Anjuman Ghulaman-e-Qalandar</h1>
    </div>
    <div class="body">
      ${contentHtml}
    </div>
    <div class="footer">
      <p>© 2026 Anjuman Ghulamane Qalandar. All rights reserved.</p>
      <p>This is an automated security email. Please do not reply directly.</p>
    </div>
  </div>
</body>
</html>
`;

/**
 * Sends a 6-digit verification code to the user after signup
 */
export async function sendVerificationEmail(
  toEmail: string,
  fullName: string,
  code: string
): Promise<boolean> {
  const content = `
    <h2>Assalamu Alaikum ${fullName},</h2>
    <p>Thank you for registering on the **Anjuman Ghulaman-e-Qalandar**. To complete your signup and verify your email address, please use the following 6-digit verification code:</p>
    <div class="code-container">
      <p class="code">${code}</p>
    </div>
    <p>This verification code is valid for **15 minutes**. If you did not request this, please ignore this email.</p>
    <br/>
    <p>JazakAllah Khair,<br/>Anjuman Ghulamane Qalandar Team</p>
  `;

  try {
    await transporter.sendMail({
      from: `"Anjuman Ghulaman-e-Qalandar" <${SMTP_USER}>`,
      to: toEmail,
      subject: 'Email Verification Code - Anjuman Ghulaman-e-Qalandar',
      html: EMAIL_TEMPLATE_LAYOUT('Verify Your Email', content),
    });
    return true;
  } catch (err) {
    console.error('SMTP verification email error:', err);
    return false;
  }
}

/**
 * Sends a welcome email after the account is successfully verified
 */
export async function sendWelcomeEmail(
  toEmail: string,
  fullName: string
): Promise<boolean> {
  const content = `
    <h2>Assalamu Alaikum ${fullName},</h2>
    <p>Welcome to the **Anjuman Ghulaman-e-Qalandar** community! Your email address has been successfully verified.</p>
    <p>Your account is currently **pending admin approval**. You will receive another email as soon as the administration approves your account.</p>
    <p>Once approved, you will be able to log in to your account, track your daily recitations, submit counts from your mobile or web app, and view global leaderboards.</p>
    <br/>
    <p>JazakAllah Khair,<br/>Anjuman Ghulamane Qalandar Team</p>
  `;

  try {
    await transporter.sendMail({
      from: `"Anjuman Ghulaman-e-Qalandar" <${SMTP_USER}>`,
      to: toEmail,
      subject: 'Welcome to Anjuman Ghulaman-e-Qalandar!',
      html: EMAIL_TEMPLATE_LAYOUT('Welcome!', content),
    });
    return true;
  } catch (err) {
    console.error('SMTP welcome email error:', err);
    return false;
  }
}

/**
 * Sends a password reset 6-digit code
 */
export async function sendResetPasswordEmail(
  toEmail: string,
  fullName: string,
  code: string
): Promise<boolean> {
  const content = `
    <h2>Assalamu Alaikum ${fullName},</h2>
    <p>We received a request to reset the password for your **Anjuman Ghulaman-e-Qalandar** account. Please use the following 6-digit security code to verify your identity:</p>
    <div class="code-container">
      <p class="code">${code}</p>
    </div>
    <p>This code is valid for **15 minutes**. If you did not request a password reset, please secure your account immediately.</p>
    <br/>
    <p>JazakAllah Khair,<br/>Anjuman Ghulamane Qalandar Team</p>
  `;

  try {
    await transporter.sendMail({
      from: `"Anjuman Ghulaman-e-Qalandar" <${SMTP_USER}>`,
      to: toEmail,
      subject: 'Password Reset Request - Anjuman Ghulaman-e-Qalandar',
      html: EMAIL_TEMPLATE_LAYOUT('Reset Your Password', content),
    });
    return true;
  } catch (err) {
    console.error('SMTP reset email error:', err);
    return false;
  }
}

/**
 * Sends a security notification immediately after a password is changed
 */
export async function sendPasswordChangedEmail(
  toEmail: string,
  fullName: string
): Promise<boolean> {
  const content = `
    <h2>Assalamu Alaikum ${fullName},</h2>
    <p>This is a security notification to confirm that the password for your **Anjuman Ghulaman-e-Qalandar** account was recently changed.</p>
    <p>If you made this change, no further action is required.</p>
    <p>**If you did not change your password**, please contact our administration immediately to secure your account.</p>
    <br/>
    <p>JazakAllah Khair,<br/>Anjuman Ghulamane Qalandar Team</p>
  `;

  try {
    await transporter.sendMail({
      from: `"Anjuman Ghulaman-e-Qalandar" <${SMTP_USER}>`,
      to: toEmail,
      subject: 'Security Alert: Password Changed',
      html: EMAIL_TEMPLATE_LAYOUT('Password Changed', content),
    });
    return true;
  } catch (err) {
    console.error('SMTP password change alert error:', err);
    return false;
  }
}

/**
 * Sends a Support Ticket / Contact Message details to the administration mail desk
 */
export async function sendSupportEmail(
  fromName: string,
  fromEmail: string,
  messageText: string
): Promise<boolean> {
  const content = `
    <h2>New Support Inquiry Received</h2>
    <p>You have received a new contact support request from the web portal.</p>
    <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
      <tr>
        <td style="padding: 8px; font-weight: bold; width: 120px; border-bottom: 1px solid #e2e8f0;">Name:</td>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${fromName}</td>
      </tr>
      <tr>
        <td style="padding: 8px; font-weight: bold; border-bottom: 1px solid #e2e8f0;">Email:</td>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${fromEmail}</td>
      </tr>
    </table>
    <div style="margin-top: 20px; padding: 15px; background-color: #f1f5f9; border-radius: 8px; border-left: 4px solid #059669;">
      <p style="margin: 0; font-style: italic;">"${messageText}"</p>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `"Support Form" <${SMTP_USER}>`,
      to: SMTP_USER, // Sends to the organization's email address
      replyTo: fromEmail,
      subject: `Support Inquiry from ${fromName}`,
      html: EMAIL_TEMPLATE_LAYOUT('Support Inquiry', content),
    });
    return true;
  } catch (err) {
    console.error('SMTP support inquiry email error:', err);
    return false;
  }
}

/**
 * Sends an email when the admin approves the user account
 */
export async function sendApprovalEmail(
  toEmail: string,
  fullName: string
): Promise<boolean> {
  const content = `
    <h2>Assalamu Alaikum ${fullName},</h2>
    <p>Good news! Your account on the **Anjuman Ghulaman-e-Qalandar** platform has been **approved** by the administration.</p>
    <p>You now have full access to log in, track your daily Durood-o-Salam recitations, and view the community gallery and events.</p>
    <br/>
    <p>JazakAllah Khair,<br/>Anjuman Ghulamane Qalandar Team</p>
  `;

  try {
    await transporter.sendMail({
      from: `"Anjuman Ghulaman-e-Qalandar" <${SMTP_USER}>`,
      to: toEmail,
      subject: 'Account Approved - Anjuman Ghulaman-e-Qalandar',
      html: EMAIL_TEMPLATE_LAYOUT('Account Approved!', content),
    });
    return true;
  } catch (err) {
    console.error('SMTP approval email error:', err);
    return false;
  }
}
