import { NextResponse, NextRequest } from 'next/server';

/**
 * Decodes the public payload of a JWT token inside the Edge Middleware.
 * This is safe because signature verification is fully handled inside the Node.js API routes and Page Server Components.
 */
function parseJwtPayload(token: string): { userId: string; email: string; isAdmin: boolean; exp: number } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    
    // Polyfill-safe decoding in Edge Runtime
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const decoded = new TextDecoder().decode(bytes);
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get('session')?.value;

  // Define route classifications
  const isAuthRoute = ['/login', '/signup', '/verify', '/forgot-password', '/reset-password'].some(
    (path) => pathname === path || pathname.startsWith(path + '/')
  );
  
  const isProtectedRoute = ['/dashboard', '/admin', '/log', '/events', '/profile'].some(
    (path) => pathname === path || pathname.startsWith(path + '/')
  );

  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

  // Parse and check token expiry
  const payload = sessionCookie ? parseJwtPayload(sessionCookie) : null;
  const isTokenExpired = payload ? Date.now() >= payload.exp * 1000 : true;
  const isAuthenticated = payload && !isTokenExpired;

  // Redirect Logic:
  // 1. If trying to access protected page without valid authentication -> Redirect to /login
  if (isProtectedRoute && !isAuthenticated) {
    const response = NextResponse.redirect(new URL('/login', request.url));
    if (sessionCookie) {
      // Clear expired cookie
      response.cookies.delete('session');
    }
    return response;
  }

  // 2. If trying to access admin page but is not an administrator -> Redirect to /dashboard
  if (isAdminRoute && isAuthenticated && !payload.isAdmin) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // 3. If authenticated and trying to hit authentication pages (e.g. login/signup) -> Redirect to /dashboard
  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

// Configure routes to run middleware on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - assets/ (project assets)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|assets).*)',
  ],
};
