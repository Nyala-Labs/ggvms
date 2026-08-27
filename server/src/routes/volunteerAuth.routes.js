import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { prisma } from '../lib/prisma.js';
import { signVolunteerToken } from '../lib/jwt.js';
import { authMiddleware, requireAdmin } from '../middleware/auth.js';
import {
  sendVolunteerPasswordResetEmail,
  sendVolunteerWelcomeEmail,
} from '../lib/email.js';

const router = Router();

// POST /api/volunteer-auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const volunteer = await prisma.volunteer.findFirst({
      where: { email: (email || '').toLowerCase(), archivedAt: null },
    });
    if (!volunteer || !volunteer.portalEnabled || !volunteer.passwordHash) {
      return res.status(401).json({ message: 'Portal access is not enabled for this account, or the credentials are wrong.' });
    }
    if (!(await bcrypt.compare(password || '', volunteer.passwordHash))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    await prisma.volunteer.update({ where: { id: volunteer.id }, data: { lastLoginAt: new Date() } });
    const token = signVolunteerToken(volunteer);
    res.json({ token, volunteer: { id: volunteer.id, fullName: volunteer.fullName, email: volunteer.email } });
  } catch (err) {
    next(err);
  }
});

// POST /api/volunteer-auth/forgot-password
router.post('/forgot-password', async (req, res, next) => {
  try {
    const { email } = req.body;
    const volunteer = await prisma.volunteer.findFirst({
      where: { email: (email || '').toLowerCase(), portalEnabled: true, archivedAt: null },
    });
    if (volunteer) await sendVolunteerPasswordResetEmail(volunteer);
    res.json({ message: 'If an account exists for that email, a reset link has been sent.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/volunteer-auth/verify-reset/:token
router.get('/verify-reset/:token', async (req, res, next) => {
  try {
    const record = await prisma.passwordResetToken.findUnique({ where: { token: req.params.token } });
    const valid = record && !record.usedAt && record.expiresAt > new Date() && record.entityType === 'volunteer';
    res.json({ valid: !!valid, entityType: record?.entityType || null });
  } catch (err) {
    next(err);
  }
});

// POST /api/volunteer-auth/reset-password
router.post('/reset-password', async (req, res, next) => {
  try {
    const { token, password } = req.body;
    if (!password || password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    }
    const record = await prisma.passwordResetToken.findUnique({ where: { token: token || '' } });
    if (!record || record.usedAt || record.expiresAt < new Date() || record.entityType !== 'volunteer') {
      return res.status(400).json({ message: 'Invalid or expired reset token.' });
    }
    await prisma.volunteer.update({
      where: { id: record.entityId },
      data: { passwordHash: await bcrypt.hash(password, 10), portalEnabled: true },
    });
    await prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } });
    res.json({ message: 'Password updated. You can now log in to the portal.' });
  } catch (err) {
    next(err);
  }
});

// POST /api/volunteer-auth/enable/:id  (admin - enables portal + sends welcome email)
router.post('/enable/:id', authMiddleware, requireAdmin, async (req, res, next) => {
  try {
    const volunteer = await prisma.volunteer.findUnique({ where: { id: req.params.id } });
    if (!volunteer) return res.status(404).json({ message: 'Volunteer not found.' });

    let passwordHash = volunteer.passwordHash;
    let generated = false;
    let tempPassword = null;
    if (req.body.password) {
      passwordHash = await bcrypt.hash(req.body.password, 10);
    } else if (!passwordHash) {
      tempPassword = randomBytes(6).toString('base64url'); // 8 chars, URL-safe
      passwordHash = await bcrypt.hash(tempPassword, 10);
      generated = true;
      // eslint-disable-next-line no-console
      console.log(`[portal] Temporary password for ${volunteer.email}: ${tempPassword}`);
    }

    const updated = await prisma.volunteer.update({
      where: { id: volunteer.id },
      data: { portalEnabled: true, passwordHash },
    });
    await sendVolunteerWelcomeEmail(updated, tempPassword).catch((e) => console.error('email error', e));
    res.json({
      message: generated
        ? 'Portal enabled. A temporary password was emailed to the volunteer.'
        : 'Portal enabled.',
      volunteer: updated,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/volunteer-auth/reset/:id  (admin - resets portal password)
router.patch('/reset/:id', authMiddleware, requireAdmin, async (req, res, next) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    }
    const volunteer = await prisma.volunteer.update({
      where: { id: req.params.id },
      data: { passwordHash: await bcrypt.hash(password, 10), portalEnabled: true },
    });
    await sendVolunteerPasswordResetEmail(volunteer).catch((e) => console.error('email error', e));
    res.json({ message: 'Portal password reset.' });
  } catch (err) {
    next(err);
  }
});

export default router;
