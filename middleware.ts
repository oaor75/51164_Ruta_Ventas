import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Let Next.js internal files, api routes, and static assets pass
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  // Get session cookie
  const sessionCookie = request.cookies.get('session_user');
  let user = null;

  if (sessionCookie?.value) {
    try {
      user = JSON.parse(sessionCookie.value);
    } catch (e) {
      // Cookie corrupted
    }
  }

  // 1. NOT Authenticated
  if (!user) {
    if (pathname !== '/login') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    return NextResponse.next();
  }

  // 2. Authenticated
  if (pathname === '/login' || pathname === '/') {
    if (user.role === 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    } else {
      return NextResponse.redirect(new URL('/mi-ruta', request.url));
    }
  }

  // 3. Admin Route protection
  const isAdminRoute = [
    '/dashboard',
    '/pedidos',
    '/productos',
    '/tiendas',
    '/rutas',
  ].some(route => pathname.startsWith(route));

  if (isAdminRoute && user.role !== 'admin') {
    return NextResponse.redirect(new URL('/mi-ruta', request.url));
  }

  // 4. Vendedor Route protection
  const isVendedorRoute = [
    '/mi-ruta',
    '/inventario',
  ].some(route => pathname.startsWith(route));

  if (isVendedorRoute && user.role !== 'vendedor') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
