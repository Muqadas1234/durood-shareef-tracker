import { Platform } from 'react-native';
import Constants from 'expo-constants';

/**
 * Resolves the Next.js API base URL for the mobile app.
 * Mobile never connects to PostgreSQL directly — it uses the same
 * /api/durood routes as the website, which read/write Neon via DATABASE_URL.
 */
function getDevApiBaseUrl(): string {
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `http://${host}:3000`;
    }
  }

  const debuggerHost = (
    Constants as { expoGoConfig?: { debuggerHost?: string } }
  ).expoGoConfig?.debuggerHost?.split(':')[0];

  if (debuggerHost && debuggerHost !== 'localhost' && debuggerHost !== '127.0.0.1') {
    return `http://${debuggerHost}:3000`;
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000';
  }

  return 'http://localhost:3000';
}

function resolveApiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_BASE_URL;
  const fromExtra = Constants.expoConfig?.extra?.apiBaseUrl as string | undefined;
  const configured = fromEnv || fromExtra;

  if (configured && !configured.includes('your-deployed-domain')) {
    return configured.replace(/\/$/, '');
  }

  if (__DEV__) {
    // Use the live backend for local testing to avoid network errors if localhost:3000 isn't running
    return 'https://durood-shareef-tracker.vercel.app';
  }

  return 'https://durood-shareef-tracker.vercel.app';
}

export const API_BASE_URL = resolveApiBaseUrl();

export const API_ENDPOINTS = {
  dashboard: '/api/durood',
  submit: '/api/durood',
  signup: '/api/auth/signup',
  login: '/api/auth/login',
  verify: '/api/auth/verify',
  resend: '/api/auth/resend',
  forgotPassword: '/api/auth/forgot-password',
  resetPassword: '/api/auth/reset-password',
  me: '/api/auth/me',
} as const;

export const POLLING_INTERVAL_MS = 5000;
export const CACHE_KEY_DASHBOARD = 'durood_dashboard_cache';
export const STORAGE_KEYS = {
  language: 'durood_tracker_lang',
  name: 'durood_tracker_name',
  country: 'durood_tracker_country',
  city: 'durood_tracker_city',
  onboardingComplete: 'durood_onboarding_complete',
  token: 'durood_tracker_token',
  isVerified: 'durood_tracker_is_verified',
} as const;

if (__DEV__) {
  console.log('[Durood] API base URL:', API_BASE_URL);
  console.log('[Durood] Same database as website via Next.js API');
}
