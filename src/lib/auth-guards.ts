import { NextResponse } from 'next/server';
import { getSessionFromRequest, SessionPayload } from './auth-helpers';

export type AuthenticatedHandler = (
  request: Request,
  context: { params: Record<string, string>; user: SessionPayload }
) => Promise<Response> | Response;

/**
 * Route guard wrapper requiring a valid user session.
 * Rejects with 401 Unauthorized if not logged in.
 */
export function withLoginRequired(handler: AuthenticatedHandler) {
  return async (request: Request, context: any) => {
    const user = getSessionFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: User authentication is required' },
        { status: 401 }
      );
    }
    return handler(request, { ...context, user });
  };
}

/**
 * Route guard wrapper requiring a valid token via header or cookie.
 * Rejects with 401 Unauthorized if token is missing or expired.
 */
export function withApiLoginRequired(handler: AuthenticatedHandler) {
  return async (request: Request, context: any) => {
    const user = getSessionFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'API Unauthorized: Token is missing or invalid' },
        { status: 401 }
      );
    }
    return handler(request, { ...context, user });
  };
}

/**
 * Route guard wrapper requiring administrative permissions.
 * Rejects with 401 if unauthenticated, and 403 if authenticated but not an admin.
 */
export function withAdminLoginRequired(handler: AuthenticatedHandler) {
  return async (request: Request, context: any) => {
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
    return handler(request, { ...context, user });
  };
}
