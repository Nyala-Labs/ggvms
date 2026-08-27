import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { signAdminToken, verifyToken } from '../lib/jwt.js';
import { authMiddleware, requireSuperAdmin } from '../middleware/auth.js';
import { sendAdminPasswordResetEmail } from '../lib/email.js';

const router = Router();

// Open during first-run bootstrap (when no users exist), otherwise SUPER_ADMIN only.
async function assertCanRegister(req, res, next) {
  const count = await prisma.user.count();
  if (count === 0) return next();
  return requireSuperAdmin(req, res, next);
}

// POST /api/auth/register
router.post('/register', assertCanRegister, async (req, res, next) => {
  try {
    const { email, password, name, role = 'ADMIN' } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ message: 'email, password and name are required.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    }
    const exists = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (exists) return res.status(409).json({ message: 'A user with this email already exists.' });

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        passwordHash: await bcrypt.hash(password, 10),
        name,
        role,
      },
    });
    res.status(201).json({ user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email: (email || '').toLowerCase() } });
    if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const token = signAdminToken(user);
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(401).json({ message: 'User no longer exists.' });
    res.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email: (email || '').toLowerCase() } });
    if (user) await sendAdminPasswordResetEmail(user);
    // Always respond 200 to avoid leaking which emails exist.
    res.json({ message: 'If an account exists for that email, a reset link has been sent.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/verify-reset/:token
router.get('/verify-reset/:token', async (req, res, next) => {
  try {
    const record = await prisma.passwordResetToken.findUnique({ where: { token: req.params.token } });
    const valid = record && !record.usedAt && record.expiresAt > new Date() && record.entityType === 'admin';
    res.json({ valid: !!valid, entityType: record?.entityType || null });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res, next) => {
  try {
    const { token, password } = req.body;
    if (!password || password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    }
    const record = await prisma.passwordResetToken.findUnique({ where: { token: token || '' } });
    if (!record || record.usedAt || record.expiresAt < new Date() || record.entityType !== 'admin') {
      return res.status(400).json({ message: 'Invalid or expired reset token.' });
    }
    await prisma.user.update({
      where: { id: record.entityId },
      data: { passwordHash: await bcrypt.hash(password, 10) },
    });
    await prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } });
    res.json({ message: 'Password updated. You can now log in.' });
  } catch (err) {
    next(err);
  }
});

export default router;
