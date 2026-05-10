import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'

const JWT_SECRET = process.env.JWT_SECRET
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is required. Please set it in .env.local')
}
const JWT_SECRET_STR: string = JWT_SECRET

const TOKEN_NAME = 'auth_token'

export interface JWTPayload {
  userId: string
  email: string
  role: 'user' | 'admin'
  name: string
}

export function signToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET_STR, { expiresIn: '7d' })
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET_STR)
    return decoded as unknown as JWTPayload
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('[VERIFY TOKEN ERROR]', { message })
    return null
  }
}

export function getTokenFromRequest(req: NextRequest): string | null {
  const cookieToken = req.cookies.get(TOKEN_NAME)?.value
  if (cookieToken) return cookieToken

  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.substring(7)
  }

  return null
}

export function getUserFromRequest(req: NextRequest): JWTPayload | null {
  const token = getTokenFromRequest(req)
  if (!token) return null
  return verifyToken(token)
}

export function setAuthCookie(token: string) {
  const cookieStore = cookies()
  cookieStore.set(TOKEN_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60,
    path: '/',
  })
}

export function clearAuthCookie() {
  const cookieStore = cookies()
  cookieStore.delete(TOKEN_NAME)
}

export function getAuthToken(): string | undefined {
  const cookieStore = cookies()
  return cookieStore.get(TOKEN_NAME)?.value
}
