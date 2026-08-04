import { NextResponse } from 'next/server';
import { getSessionFromRequest, SessionPayload } from './auth-helpers';
import { pool } from '@/lib/db';

export type AuthenticatedHandler = (
  request: Request,
  context: { params: Record<string, string>; user: SessionPayload }
) => Promise<Response> | Response;

/**
 * Helper: resolve params from Next.js context.
 * In Next.js 16+, params is a Promise; in earlier versions it's a plain object.
 */
async function resolveParams(context: { params?: Record<string, string> | Promise<Record<string, string>> } | undefined): Promise<Record<string, string>> {
  if (context?.params && typeof context.params.then === 'function') {
    return await context.params;
  }
  return context?.params || {};
}

/**
 * Helper: check if a user is still approved in the database.
 */
async function checkIsApproved(userId: string): Promise<boolean> {
  try {
    const res = await pool.query('SELECT is_approved FROM public.users WHERE id = $1', [userId]);
    if (res.rows.length === 0) return false;
    return res.rows[0].is_approved === true;
  } catch (err) {
    console.error('Error checking is_approved:', err);
    return false; // Fail safe
  }
}

function buildRevokedResponse() {
  const response = NextResponse.json(
    { success: false, error: 'Unauthorized: Your account access has been revoked.' },
    { status: 401 }
  );
  response.cookies.delete('session');
  return response;
}

/**
 * Route guard wrapper requiring a valid user session and approved status.
 * Rejects with 401 Unauthorized if not logged in or revoked.
 */
export function withLoginRequired(handler: AuthenticatedHandler) {
  return async (request: Request, context: { params?: Record<string, string> | Promise<Record<string, string>> } | undefined) => {
    const user = getSessionFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: User authentication is required' },
        { status: 401 }
      );
    }
    
    const isApproved = await checkIsApproved(user.userId);
    if (!isApproved) {
      return buildRevokedResponse();
    }

    const params = await resolveParams(context);
    return handler(request, { params, user });
  };
}

/**
 * Route guard wrapper requiring a valid token via header or cookie and approved status.
 * Rejects with 401 Unauthorized if token is missing, expired, or user is revoked.
 */
export function withApiLoginRequired(handler: AuthenticatedHandler) {
  return async (request: Request, context: { params?: Record<string, string> | Promise<Record<string, string>> } | undefined) => {
    const user = getSessionFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'API Unauthorized: Token is missing or invalid' },
        { status: 401 }
      );
    }
    
    const isApproved = await checkIsApproved(user.userId);
    if (!isApproved) {
      return buildRevokedResponse();
    }

    const params = await resolveParams(context);
    return handler(request, { params, user });
  };
}

/**
 * Route guard wrapper requiring administrative permissions.
 * Rejects with 401 if unauthenticated, 403 if authenticated but not an admin.
 */
export function withAdminLoginRequired(handler: AuthenticatedHandler) {
  return async (request: Request, context: { params?: Record<string, string> | Promise<Record<string, string>> } | undefined) => {
    const user = getSessionFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: User authentication is required' },
        { status: 401 }
      );
    }
    if (!user.isAdmin) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Administrative permissions required' },
        { status: 403 }
      );
    }
    
    const isApproved = await checkIsApproved(user.userId);
    if (!isApproved) {
      return buildRevokedResponse();
    }

    const params = await resolveParams(context);
    return handler(request, { params, user });
  };
}
