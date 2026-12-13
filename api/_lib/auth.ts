import type { VercelRequest, VercelResponse } from '@vercel/node';
import { SignJWT, jwtVerify } from 'jose';
import crypto from 'node:crypto';

const COOKIE_NAME = 'lst_admin_session';

function isProductionEnv(): boolean {
  return Boolean(process.env.VERCEL || process.env.NODE_ENV === 'production');
}

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (isProductionEnv()) {
      throw new Error('JWT_SECRET environment variable is not configured.');
    }
    return new TextEncoder().encode('local-dev-jwt-secret-change-in-production');
  }
  return new TextEncoder().encode(secret);
}

export function getExpectedAdminPassword(): string {
  const pwd = process.env.ADMIN_PASSWORD;
  if (!pwd) {
    if (isProductionEnv()) {
      throw new Error('ADMIN_PASSWORD environment variable is not configured.');
    }
    return 'admin123';
  }
  return pwd;
}

export function verifyPasswordMatch(input: string, expected: string): boolean {
  const hashA = crypto.createHash('sha256').update(input).digest();
  const hashB = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function signAdminToken(): Promise<string> {
  return new SignJWT({ role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getJwtSecret());
}

export async function verifyAdminSession(req: VercelRequest): Promise<boolean> {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return payload.role === 'admin';
  } catch {
    return false;
  }
}

function useSecureCookie(): boolean {
  if (process.env.COOKIE_SECURE === 'true') return true;
  if (process.env.COOKIE_SECURE === 'false') return false;
  return Boolean(process.env.VERCEL);
}

export function setSessionCookie(res: VercelResponse, token: string): void {
  const flags = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${7 * 24 * 60 * 60}`,
  ];
  if (useSecureCookie()) flags.push('Secure');
  res.setHeader('Set-Cookie', flags.join('; '));
}

export function clearSessionCookie(res: VercelResponse): void {
  const flags = [`${COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (useSecureCookie()) flags.push('Secure');
  res.setHeader('Set-Cookie', flags.join('; '));
}

export async function requireAdmin(req: VercelRequest, res: VercelResponse): Promise<boolean> {
  const ok = await verifyAdminSession(req);
  if (!ok) {
    res.status(401).json({ error: 'Unauthorized. Silakan login admin terlebih dahulu.' });
    return false;
  }
  return true;
}

// x-real-ip is set by Vercel; elsewhere clients can forge it, so use the socket.
export function clientIp(req: VercelRequest): string {
  return String((process.env.VERCEL && req.headers?.['x-real-ip']) || req.socket?.remoteAddress || 'unknown');
}
