import crypto from 'node:crypto';
import { Router } from 'express';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { admins, siteContent, users } from '../db/schema.ts';
import { ensureDatabaseSeeded } from '../db/seed.ts';
import {
  type AuthRequest,
  clearSessionCookie,
  hashPassword,
  optionalAuth,
  requireAuth,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
} from '../middleware/auth.ts';

export const authRouter = Router();

const ADMIN_CLAIM_KEY = 'claimed_admin_password_hash';

async function getAdminBootstrapState() {
  const envPasscode = (process.env['ADMIN_PASSCODE'] || '').trim();
  if (envPasscode.length > 0) {
    return { mode: 'env_passcode' as const, needsInitialClaim: false };
  }
  const rows = await db
    .select()
    .from(siteContent)
    .where(eq(siteContent.key, ADMIN_CLAIM_KEY))
    .limit(1);
  return {
    mode: 'claimed_password' as const,
    needsInitialClaim: !rows[0]?.value,
    claimedHash: rows[0]?.value ?? null,
  };
}

authRouter.get('/me', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureDatabaseSeeded();
    const bootstrap = await getAdminBootstrapState();
    res.json({
      user: req.authUser ?? null,
      needsAdminClaim: bootstrap.needsInitialClaim,
    });
  } catch (err) {
    console.error('GET /api/auth/me error:', err);
    res.status(500).json({ error: 'Unable to fetch session state.' });
  }
});

authRouter.post('/sync-firebase', requireAuth, async (req: AuthRequest, res) => {
  try {
    res.json({ user: req.authUser });
  } catch (err) {
    console.error('POST /api/auth/sync-firebase error:', err);
    res.status(500).json({ error: 'Unable to sync account.' });
  }
});

authRouter.post('/register', async (req, res) => {
  try {
    await ensureDatabaseSeeded();
    const { fullName, email, phone, password } = req.body ?? {};
    if (
      typeof fullName !== 'string' ||
      fullName.trim().length < 2 ||
      typeof email !== 'string' ||
      !email.includes('@') ||
      typeof password !== 'string' ||
      password.length < 8
    ) {
      res.status(400).json({
        error: 'Provide a valid full name, email address, and password (minimum 8 characters).',
      });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (existing[0]) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const adminRows = await db
      .select({ id: admins.id, isActive: admins.isActive })
      .from(admins)
      .where(eq(admins.email, normalizedEmail))
      .limit(1);
    const isAdmin = Boolean(adminRows[0]?.isActive);

    const passwordHash = hashPassword(password);
    const [created] = await db
      .insert(users)
      .values({
        fullName: fullName.trim(),
        email: normalizedEmail,
        phone: typeof phone === 'string' ? phone.trim() : '',
        passwordHash,
        authProvider: 'email',
        role: isAdmin ? 'admin' : 'customer',
      })
      .returning();

    const token = signSessionToken({
      userId: created.id,
      email: created.email,
      isAdmin,
    });
    setSessionCookie(res, token);

    res.status(201).json({
      user: {
        id: created.id,
        uid: created.uid,
        email: created.email,
        fullName: created.fullName,
        role: created.role,
        isAdmin,
        authProvider: created.authProvider,
      },
    });
  } catch (err) {
    console.error('POST /api/auth/register error:', err);
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

authRouter.post('/login', async (req, res) => {
  try {
    await ensureDatabaseSeeded();
    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);
    const user = rows[0];

    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const adminRows = await db
      .select({ id: admins.id, isActive: admins.isActive })
      .from(admins)
      .where(eq(admins.email, normalizedEmail))
      .limit(1);
    const isAdmin = user.role === 'admin' || Boolean(adminRows[0]?.isActive);

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      isAdmin,
    });
    setSessionCookie(res, token);

    res.json({
      user: {
        id: user.id,
        uid: user.uid,
        email: user.email,
        fullName: user.fullName,
        role: isAdmin ? 'admin' : user.role,
        isAdmin,
        authProvider: user.authProvider,
      },
    });
  } catch (err) {
    console.error('POST /api/auth/login error:', err);
    res.status(500).json({ error: 'Sign-in failed. Please try again.' });
  }
});

authRouter.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body ?? {};
    if (typeof email !== 'string' || !email.includes('@')) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    const rows = await db
      .select({ id: users.id, authProvider: users.authProvider })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    let resetTokenPreview: string | undefined;
    if (rows[0]) {
      const resetToken = crypto.randomBytes(16).toString('hex');
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
      await db
        .update(users)
        .set({ resetToken, resetExpiresAt: expiresAt, updatedAt: new Date() })
        .where(eq(users.id, rows[0].id));
      resetTokenPreview = resetToken;
    }

    res.json({
      message:
        'If an account exists for that email, a password reset code has been generated and expires in 30 minutes.',
      demoResetCode: resetTokenPreview,
    });
  } catch (err) {
    console.error('POST /api/auth/forgot-password error:', err);
    res.status(500).json({ error: 'Unable to process password reset request.' });
  }
});

authRouter.post('/reset-password', async (req, res) => {
  try {
    const { email, resetCode, newPassword } = req.body ?? {};
    if (
      typeof email !== 'string' ||
      typeof resetCode !== 'string' ||
      typeof newPassword !== 'string' ||
      newPassword.length < 8
    ) {
      res.status(400).json({
        error: 'Valid email, reset code, and new password (min 8 chars) are required.',
      });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);
    const user = rows[0];

    if (
      !user ||
      !user.resetToken ||
      !user.resetExpiresAt ||
      user.resetExpiresAt < new Date() ||
      user.resetToken !== resetCode.trim()
    ) {
      res.status(400).json({ error: 'Invalid or expired reset code.' });
      return;
    }

    const passwordHash = hashPassword(newPassword);
    await db
      .update(users)
      .set({
        passwordHash,
        resetToken: null,
        resetExpiresAt: null,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id));

    res.json({ message: 'Password updated successfully. You may now sign in.' });
  } catch (err) {
    console.error('POST /api/auth/reset-password error:', err);
    res.status(500).json({ error: 'Failed to reset password.' });
  }
});

authRouter.post('/admin-claim', async (req, res) => {
  try {
    await ensureDatabaseSeeded();
    const { passcode } = req.body ?? {};
    if (typeof passcode !== 'string' || passcode.trim().length < 6) {
      res.status(400).json({ error: 'Administrator passcode must be at least 6 characters.' });
      return;
    }

    const envPasscode = (process.env['ADMIN_PASSCODE'] || '').trim();
    if (envPasscode.length > 0) {
      const inputBuf = Buffer.from(passcode);
      const envBuf = Buffer.from(envPasscode);
      if (inputBuf.length !== envBuf.length || !crypto.timingSafeEqual(inputBuf, envBuf)) {
        res.status(401).json({ error: 'Invalid administrator passcode.' });
        return;
      }
    } else {
      const state = await getAdminBootstrapState();
      if (state.needsInitialClaim) {
        // First-run atomic claim
        const hashed = hashPassword(passcode.trim());
        await db
          .insert(siteContent)
          .values({ key: ADMIN_CLAIM_KEY, value: hashed })
          .onConflictDoNothing({ target: siteContent.key });
      } else if (!state.claimedHash || !verifyPassword(passcode.trim(), state.claimedHash)) {
        res.status(401).json({ error: 'Invalid administrator password.' });
        return;
      }
    }

    const token = signSessionToken({
      userId: 0,
      email: 'admin@youniquevastra.in',
      isAdmin: true,
    });
    setSessionCookie(res, token);

    res.json({
      user: {
        id: 0,
        uid: null,
        email: 'admin@youniquevastra.in',
        fullName: 'Atelier Administrator',
        role: 'admin',
        isAdmin: true,
        authProvider: 'admin_passcode',
      },
    });
  } catch (err) {
    console.error('POST /api/auth/admin-claim error:', err);
    res.status(500).json({ error: 'Administrator verification failed.' });
  }
});

authRouter.post('/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ success: true });
});
