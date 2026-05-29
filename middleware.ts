import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that require authentication (protected)
// /champions-league and /rules are public
const protectedRoutes = [
  '/dashboard',
  '/getting-started',
  '/admin/dashboard',
  '/profile',
  '/stats',
  '/match-lobby',
  '/leagues',
  '/league',
  '/my-leagues',
  '/wallet',
  '/store',
  '/community',
  '/admin',
  '/onboarding',
  '/presentation',
  '/champions-league/bracket',
];

// Public routes under otherwise-protected prefixes (e.g. admin guest pages)
const guestRoutes = [
  '/admin/signin',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Refresh JWT is HttpOnly — middleware can read it. Indicates an active session (access token lives in memory only).
  const hasRefreshSession = !!request.cookies.get('refresh_token')?.value;

  // Check if this is an explicitly public route (even under a protected prefix)
  const isGuestRoute = guestRoutes.some(route => pathname === route);

  // Check if route is protected
  const isProtectedRoute = !isGuestRoute && protectedRoutes.some(route =>
    pathname === route || pathname.startsWith(`${route}/`)
  );

  // If accessing protected route without session cookie, redirect to signin
  if (isProtectedRoute && !hasRefreshSession) {
    // Unauthenticated access to /admin/* (excluding /admin/signin) → redirect to admin signin
    const isAdminRoute = pathname.startsWith('/admin');
    const signInUrl = new URL(isAdminRoute ? '/admin/signin' : '/signin', request.url);
    // Preserve the query string (e.g. a reschedule email's ?tab=matches&matchId=...)
    // so the deep link survives the sign-in round-trip. (Hash never reaches the server.)
    signInUrl.searchParams.set('redirect', `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Only run auth checks on routes that can be protected — skips public pages so local dev does less work per navigation.
  matcher: [
    "/auth/login",
    "/dashboard/:path*",
    "/getting-started/:path*",
    "/profile/:path*",
    "/stats/:path*",
    "/match-lobby/:path*",
    "/leagues/:path*",
    "/league/:path*",
    "/my-leagues/:path*",
    "/wallet/:path*",
    "/store/:path*",
    "/community/:path*",
    "/onboarding/:path*",
    "/presentation/:path*",
    "/champions-league/bracket/:path*",
    "/champions-league/bracket",
    "/admin",
    "/admin/((?!signin).*)",
  ],
};
