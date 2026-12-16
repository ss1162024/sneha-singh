import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { admins, users } from '../db/schema.ts';
import { adminAuth } from '../lib/firebase-admin.ts';

const RUNTIME_SESSION_SECRET =
  process.env['SESSION_SECRET'] || crypto.randomBytes(32).toString('hex');

export const SESSION_COOKIE_NAME = 'yv_session';

export interface AuthenticatedUser {
  id: number;
  uid: string | null;
  email: string;
  fullName: string;
  role: string;
  isAdmin: boolean;
  authProvider: string;
}

export interface AuthRequest extends Request {
  authUser?: AuthenticatedUser;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  const originalBuffer = Buffer.from(originalHex, 'hex');
  if (derivedBuffer.length !== originalBuffer.length) return false;
  return crypto.timingSafeEqual(derivedBuffer, originalBuffer);
}

interface SessionPayload {
  userId: number;
  email: string;
  isAdmin: boolean;
  exp: number;
}

export function signSessionToken(payload: Omit<SessionPayload, 'exp'>): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const data = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', RUNTIME_SESSION_SECRET)
    .update(data)
    .digest('base64url');
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const data = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!data || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', RUNTIME_SESSION_SECRET)
    .update(data)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed || typeof parsed.userId !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader?: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      result[k] = decodeURIComponent(v);
    }
  }
  return result;
}

export function setSessionCookie(res: Response, token: string): void {
  const cookieAttrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
    `Max-Age=${60 * 60 * 24 * 7}`,
  ];
  res.setHeader('Set-Cookie', cookieAttrs.join('; '));
}

export function clearSessionCookie(res: Response): void {
  const cookieAttrs = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
    'Max-Age=0',
  ];
  res.setHeader('Set-Cookie', cookieAttrs.join('; '));
}

function validateMutationOrigin(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '').toString();
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) return true;
    } catch {
      return false;
    }
  }
  return false;
}

async function checkIsAdminEmail(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  const rows = await db
    .select({ id: admins.id, isActive: admins.isActive })
    .from(admins)
    .where(eq(admins.email, normalized))
    .limit(1);
  return Boolean(rows[0]?.isActive);
}

export async function resolveAuthUser(req: Request): Promise<AuthenticatedUser | null> {
  // 1. Check Bearer token (Firebase ID token)
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (token) {
      try {
        const decoded = await adminAuth.verifyIdToken(token);
        const email = (decoded.email ?? `${decoded.uid}@firebase.local`).toLowerCase();
        const fullName =
          (typeof decoded.name === 'string' && decoded.name.trim()) ||
          email.split('@')[0] ||
          'Customer';
        const isAdmin = await checkIsAdminEmail(email);

        // Atomic upsert by email/uid
        const existingByEmail = await db
          .select()
          .from(users)
          .where(eq(users.email, email))
          .limit(1);

        let dbUser = existingByEmail[0];
        if (!dbUser) {
          const inserted = await db
            .insert(users)
            .values({
              uid: decoded.uid,
              email,
              fullName,
              authProvider: 'google',
              role: isAdmin ? 'admin' : 'customer',
            })
            .onConflictDoUpdate({
              target: users.uid,
              set: { email, fullName, updatedAt: new Date() },
            })
            .returning();
          dbUser = inserted[0];
        } else if (!dbUser.uid || (isAdmin && dbUser.role !== 'admin')) {
          const updated = await db
            .update(users)
            .set({
              uid: decoded.uid,
              role: isAdmin ? 'admin' : dbUser.role,
              updatedAt: new Date(),
            })
            .where(eq(users.id, dbUser.id))
            .returning();
          dbUser = updated[0];
        }

        if (dbUser) {
          return {
            id: dbUser.id,
            uid: dbUser.uid,
            email: dbUser.email,
            fullName: dbUser.fullName,
            role: isAdmin ? 'admin' : dbUser.role,
            isAdmin: isAdmin || dbUser.role === 'admin',
            authProvider: dbUser.authProvider,
          };
        }
      } catch (err) {
        console.error('Firebase token verification failed:', err);
      }
    }
  }

  // 2. Check HttpOnly Signed Session Cookie
  const cookies = parseCookies(req.headers.cookie);
  const rawSession = cookies[SESSION_COOKIE_NAME];
  if (rawSession) {
    const payload = verifySessionToken(rawSession);
    if (payload) {
      if (!validateMutationOrigin(req)) {
        return null;
      }
      if (payload.userId === 0 && payload.isAdmin) {
        return {
          id: 0,
          uid: null,
          email: payload.email,
          fullName: 'Atelier Administrator',
          role: 'admin',
          isAdmin: true,
          authProvider: 'admin_passcode',
        };
      }
      const rows = await db
        .select()
        .from(users)
        .where(eq(users.id, payload.userId))
        .limit(1);
      const user = rows[0];
      if (user) {
        const isAdmin = payload.isAdmin || user.role === 'admin' || (await checkIsAdminEmail(user.email));
        return {
          id: user.id,
          uid: user.uid,
          email: user.email,
          fullName: user.fullName,
          role: isAdmin ? 'admin' : user.role,
          isAdmin,
          authProvider: user.authProvider,
        };
      }
    }
  }

  return null;
}

export async function optionalAuth(
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    req.authUser = (await resolveAuthUser(req)) ?? undefined;
  } catch (err) {
    console.error('Optional auth check failed:', err);
  }
  next();
}

export async function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await resolveAuthUser(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required. Please sign in to continue.' });
      return;
    }
    req.authUser = user;
    next();
  } catch (err) {
    console.error('Auth middleware error:', err);
    res.status(401).json({ error: 'Authentication failed.' });
  }
}

export async function requireAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await resolveAuthUser(req);
    if (!user || !user.isAdmin) {
      res.status(403).json({ error: 'Administrator access is required for this resource.' });
      return;
    }
    req.authUser = user;
    next();
  } catch (err) {
    console.error('Admin middleware error:', err);
    res.status(403).json({ error: 'Administrator verification failed.' });
  }
}
