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
  '/pitch',
  '/presentation',
  '/champions-league/bracket',
];

// Public routes under otherwise-protected prefixes (e.g. admin guest pages)
const guestRoutes = [
  '/admin/signin',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Get access token from cookie
  // Note: Middleware can only access cookies, not localStorage
  const accessToken = request.cookies.get('accessToken')?.value;

  // Check if this is an explicitly public route (even under a protected prefix)
  const isGuestRoute = guestRoutes.some(route => pathname === route);

  // Check if route is protected
  const isProtectedRoute = !isGuestRoute && protectedRoutes.some(route =>
    pathname === route || pathname.startsWith(`${route}/`)
  );

  // If accessing protected route without token, redirect to signin
  if (isProtectedRoute && !accessToken) {
    // Unauthenticated access to /admin/* (excluding /admin/signin) → redirect to admin signin
    const isAdminRoute = pathname.startsWith('/admin');
    const signInUrl = new URL(isAdminRoute ? '/admin/signin' : '/signin', request.url);
    signInUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(signInUrl);
  }

  // Note: We don't redirect authenticated users away from auth pages (signin/signup) in middleware
  // The client-side RouteGuard handles that since it has access to localStorage
  // This prevents redirect loops when cookie exists but localStorage token doesn't match

  return NextResponse.next();
}

export const config = {
  // Only run auth checks on routes that can be protected — skips public pages so local dev does less work per navigation.
  matcher: [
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
    "/pitch/:path*",
    "/presentation/:path*",
    "/champions-league/bracket/:path*",
    "/champions-league/bracket",
    "/admin",
    "/admin/((?!signin).*)",
  ],
};
