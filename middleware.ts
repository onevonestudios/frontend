import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that require authentication (protected)
const protectedRoutes = [
  '/dashboard',
  '/profile',
  '/stats',
  '/match-lobby',
  '/leagues',
  '/league',
  '/my-leagues',
  '/wallet',
  '/store',
  '/champions-league',
  '/community',
  '/admin',
  '/onboarding',
  '/pitch',
  '/presentation',
  '/tournament-bracket',
  '/rules',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Get access token from cookie
  // Note: Middleware can only access cookies, not localStorage
  const accessToken = request.cookies.get('accessToken')?.value;

  // Check if route is protected
  const isProtectedRoute = protectedRoutes.some(route => 
    pathname === route || pathname.startsWith(`${route}/`)
  );

  // If accessing protected route without token, redirect to signin
  if (isProtectedRoute && !accessToken) {
    const signInUrl = new URL('/signin', request.url);
    signInUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(signInUrl);
  }

  // Note: We don't redirect authenticated users away from auth pages (signin/signup) in middleware
  // The client-side RouteGuard handles that since it has access to localStorage
  // This prevents redirect loops when cookie exists but localStorage token doesn't match

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
