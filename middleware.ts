import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const CUSTOMER_JWT_SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || 'rdd_super_secret_session_key_jwt_development_982347102934871'
);

const ADMIN_JWT_SECRET = new TextEncoder().encode(
  process.env.ADMIN_SECRET || 'rdd_admin_auth_session_key_production_grade_5819384729104'
);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Protect Customer Portal routes (/account/*) and Checkout (/checkout)
  if (pathname.startsWith('/account') || pathname.startsWith('/checkout')) {
    const customerToken = request.cookies.get('rdd_customer_token')?.value;

    if (!customerToken) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    try {
      await jwtVerify(customerToken, CUSTOMER_JWT_SECRET);
    } catch {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      const response = NextResponse.redirect(loginUrl);
      response.cookies.delete('rdd_customer_token');
      return response;
    }
  }

  // 2. Protect Admin Console routes (/admin/*)
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const adminToken = request.cookies.get('rdd_admin_token')?.value;

    if (!adminToken) {
      const adminLoginUrl = new URL('/admin/login', request.url);
      return NextResponse.redirect(adminLoginUrl);
    }

    try {
      await jwtVerify(adminToken, ADMIN_JWT_SECRET);
    } catch {
      const adminLoginUrl = new URL('/admin/login', request.url);
      const response = NextResponse.redirect(adminLoginUrl);
      response.cookies.delete('rdd_admin_token');
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/account/:path*', '/admin/:path*', '/checkout/:path*'],
};
