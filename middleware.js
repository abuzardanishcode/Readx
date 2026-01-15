import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';

export async function middleware(req) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  
  // Check if user is suspended (except for admin)
  if (token && token.status === 'suspended' && token.role !== 'admin') {
    const { pathname } = req.nextUrl;
    
    // Allow access to logout and profile pages
    const allowedPaths = [
      '/api/auth/signout',
      '/logout',
      '/profile/edit',
      `/profile/${token.id}`
    ];
    
    // Block creating new content
    const blockedPaths = [
      '/list-book',
      '/books/new',
      '/forum/new',
      '/api/books',
      '/api/forum'
    ];
    
    if (!allowedPaths.some(path => pathname.startsWith(path)) && 
        blockedPaths.some(path => pathname.startsWith(path))) {
      return NextResponse.redirect(new URL('/suspended', req.url));
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/list-book',
    '/books/new',
    '/forum/new',
    '/api/books/:path*',
    '/api/forum/:path*',
  ]
};
