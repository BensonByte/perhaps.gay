import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';

export default async function middleware(req) {
  const path = req.nextUrl.pathname;

  const protectedPaths = [
    '/admin',
    '/admin/customize',
    '/admin/analytics',
    '/admin/settings',
    '/onboarding',
  ];

  const authPages = ['/login', '/register'];
  const publicPaths = ['/', '/changelogs'];

  if (publicPaths.includes(path)) {
    return NextResponse.next();
  }

  const isProtected = protectedPaths.includes(path);
  const isAuthPage = authPages.includes(path);
  const isAcceptTerms = path === '/accept-terms';

  if (isProtected || isAuthPage || isAcceptTerms) {
    const hostname = req.headers.get('host') || 'localhost';
    const isDevelopment = process.env.NODE_ENV !== 'production' || hostname.includes('localhost');
    
    try {
      const token = await getToken({
        req,
        secret: process.env.NEXTAUTH_SECRET,
        cookieName: isDevelopment ? 'next-auth.session-token' : '__Secure-next-auth.session-token',
        secureCookie: !isDevelopment,
      });

      // Not logged in — redirect to login for protected pages
      if (!token && (isProtected || isAcceptTerms)) {
        return NextResponse.redirect(new URL('/login', req.url));
      } 

      if (token) {
        // Already logged in on auth pages — redirect away
        if (isAuthPage) {
          return NextResponse.redirect(new URL('/admin', req.url));
        }

        // Hasn't accepted terms yet — force to accept-terms page
        if (!token.termsAccepted && !isAcceptTerms) {
          return NextResponse.redirect(new URL('/accept-terms', req.url));
        }

        // Terms have been updated (TERMS_EFFECTIVE_DATE) — require re-acceptance
        const currentTermsVersion = process.env.TERMS_EFFECTIVE_DATE;
        if (currentTermsVersion && token.termsAcceptedVersion !== currentTermsVersion && !isAcceptTerms) {
          return NextResponse.redirect(new URL('/accept-terms', req.url));
        }

        // Already accepted terms (and current version) but on accept-terms page — move forward
        const hasAcceptedCurrentTerms = token.termsAccepted && (!currentTermsVersion || token.termsAcceptedVersion === currentTermsVersion);
        if (hasAcceptedCurrentTerms && isAcceptTerms) {
          if (!token.handle) {
            return NextResponse.redirect(new URL('/onboarding', req.url));
          }
          return NextResponse.redirect(new URL('/admin', req.url));
        }
      }
    } catch (error) {
      console.error('Middleware error:', error);
      return NextResponse.next();
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/login', '/register', '/onboarding', '/accept-terms'],
};
