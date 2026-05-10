import { NextRequest, NextResponse } from 'next/server'

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const token = req.cookies.get('auth_token')?.value

  const protectedRoutes = ['/dashboard', '/booking']
  const authRoutes = ['/login', '/register']

  const isProtected = protectedRoutes.some((r) => pathname.startsWith(r))
  const isAuthRoute = authRoutes.some((r) => pathname.startsWith(r))

  // Proteksi halaman dengan hanya cek keberadaan cookie auth_token.
  // (Verifikasi JWT di middleware bisa gagal karena edge/node runtime & crypto)
  if (isProtected) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', req.url))
    }
    return NextResponse.next()
  }

  // Kalau sudah login, redirect dari /login atau /register ke halaman utama.
  // Kita tidak cek role di middleware agar tidak butuh verifikasi JWT.
  if (isAuthRoute && token) {
    return NextResponse.redirect(new URL('/', req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/booking/:path*', '/login', '/register'],
  runtime: 'nodejs',
}
