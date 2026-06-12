import { NextRequest, NextResponse } from 'next/server'
import { verifyTokenAsync } from '@/lib/auth'

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl

  const token = req.cookies.get('auth_token')?.value
  const verified = token ? await verifyTokenAsync(token) : null

  const protectedRoutes = ['/dashboard', '/booking']
  const authRoutes = ['/login', '/register']

  const isProtected = protectedRoutes.some((r) => pathname.startsWith(r))
  const isAuthRoute = authRoutes.some((r) => pathname.startsWith(r))

  // Rute terproteksi: redirect ke login jika belum login
  if (isProtected) {
    if (!verified) {
      const loginUrl = new URL('/login', req.url)
      loginUrl.searchParams.set('returnTo', `${pathname}${search}`)
      return NextResponse.redirect(loginUrl)
    }
    return NextResponse.next()
  }

  // Rute auth (login/register): jika sudah login, jangan biarkan masuk lagi
  if (isAuthRoute && verified) {
    // Jika ada returnTo, redirect ke sana (misalnya dari booking → login → sudah login)
    const returnTo = req.nextUrl.searchParams.get('returnTo')
    if (returnTo && returnTo.startsWith('/') && !returnTo.startsWith('//')) {
      return NextResponse.redirect(new URL(returnTo, req.url))
    }
    return NextResponse.redirect(new URL('/', req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/booking/:path*', '/login/:path*', '/register/:path*'],
}

