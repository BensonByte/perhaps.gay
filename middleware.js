import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';

export default async function middleware(req) {
  // Get the pathname of the request
  const path = req.nextUrl.pathname;

  // A list of all protected pages
  const protectedPaths = [
    '/admin',
    '/admin/customize',
    '/admin/analytics',
    '/admin/settings',
    '/onboarding',
  ];

  // Auth pages
  const authPages = ['/login', '/register'];
  
  // Public paths that don't need authentication
  const publicPaths = ['/', '/changelogs'];

  // If it's a public path, just render it
  if (publicPaths.includes(path)) {
    return NextResponse.next();
  }

  // Only check authentication for protected or auth pages
  if (protectedPaths.includes(path) || authPages.includes(path)) {
    // Get hostname for cookie domain
    const hostname = req.headers.get('host') || 'localhost';
    const isDevelopment = hostname.includes('localhost');
    
    // Get minimal token information (set session=false to avoid decoding entire token)
    const token = await getToken({
      req,
      secret: process.env.NEXTAUTH_SECRET,
      cookieName: isDevelopment ? 'next-auth.session-token' : '__Secure-next-auth.session-token',
      secureCookie: !isDevelopment,
      raw: true,
    });

    // Handle protected routes
    if (!token && protectedPaths.includes(path)) {
      return NextResponse.redirect(new URL('/login', req.url));
    } 
    
    // Handle auth pages when already logged in
    if (token && authPages.includes(path)) {
      return NextResponse.redirect(new URL('/admin', req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/login', '/register', '/onboarding'],
};
