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

function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/')
  while (base64.length % 4) {
    base64 += '='
  }
  return atob(base64)
}

export async function verifyTokenAsync(token: string): Promise<JWTPayload | null> {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null

    const [headerB64, payloadB64, signatureB64] = parts

    const header = JSON.parse(base64UrlDecode(headerB64))
    if (header.alg !== 'HS256') return null

    const payload = JSON.parse(base64UrlDecode(payloadB64)) as JWTPayload

    const exp = (payload as any).exp
    if (exp && Date.now() >= exp * 1000) {
      return null
    }

    const encoder = new TextEncoder()
    const data = encoder.encode(`${headerB64}.${payloadB64}`)
    const keyData = encoder.encode(JWT_SECRET_STR)

    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      keyData,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    )

    const sigStr = base64UrlDecode(signatureB64)
    const sigBytes = new Uint8Array(sigStr.length)
    for (let i = 0; i < sigStr.length; i++) {
      sigBytes[i] = sigStr.charCodeAt(i)
    }

    const isValid = await crypto.subtle.verify(
      'HMAC',
      cryptoKey,
      sigBytes,
      data
    )

    return isValid ? payload : null
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('[VERIFY TOKEN ASYNC ERROR]', { message })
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
