import crypto from 'crypto';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'durood-tracker-jwt-secret-qalandar-9988';

export interface SessionPayload {
  userId: string;
  email: string;
  isAdmin: boolean;
}

/**
 * Generate a cryptographically secure random salt (hex format)
 */
export function generateSalt(): string {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Hash a password using SHA-256 and a unique salt per user
 */
export function hashPassword(password: string, salt: string): string {
  return crypto.createHash('sha256').update(password + salt).digest('hex');
}

/**
 * Validates if the email matches a standard format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates password complexity (minimum length of 6 characters)
 */
export function isValidPassword(password: string): boolean {
  return !!(password && password.length >= 6);
}

/**
 * Generates a random 6-digit numeric code
 */
export function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Signs a JWT session token with a 7-day expiry
 */
export function signToken(payload: SessionPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

/**
 * Verifies a JWT session token
 */
export function verifyToken(token: string): SessionPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionPayload;
  } catch {
    return null;
  }
}

/**
 * Extract token from either the Authorization Bearer header or a session Cookie
 */
export function getTokenFromRequest(request: Request): string | null {
  // 1. Check Authorization header (commonly used by mobile apps)
  const authHeader = request.headers.get('Authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.substring(7).trim();
  }

  // 2. Check Cookie header (commonly used by browsers)
  const cookieHeader = request.headers.get('cookie');
  if (cookieHeader) {
    const match = cookieHeader.match(/(?:^|;)\s*session\s*=\s*([^;]+)/);
    if (match) {
      return decodeURIComponent(match[1]);
    }
  }

  // 3. Check URL Query params (useful for mobile file downloads via Linking.openURL)
  try {
    const url = new URL(request.url);
    const tokenQuery = url.searchParams.get('token');
    if (tokenQuery) return tokenQuery;
  } catch (err) {}

  return null;
}

/**
 * Extracts and verifies the session payload from a request
 */
export function getSessionFromRequest(request: Request): SessionPayload | null {
  const token = getTokenFromRequest(request);
  if (!token) return null;
  return verifyToken(token);
}

/**
 * Verifies a Google ID Token using Google's public tokeninfo API endpoint
 */
export async function verifyGoogleIdToken(idToken: string): Promise<{ email: string; name: string } | null> {
  try {
    const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
    if (!res.ok) return null;
    const data = await res.json();
    
    if (!data.email) return null;
    return {
      email: data.email.toLowerCase().trim(),
      name: data.name || data.email.split('@')[0],
    };
  } catch (err) {
    console.error('Google token verification failed:', err);
    return null;
  }
}

