import { Router } from 'express';
import { prisma } from '../lib/prisma.js';

const router = Router();

// POST /api/public/register  (no auth - creates a PENDING volunteer)
router.post('/register', async (req, res, next) => {
  try {
    const b = req.body;
    if (!b.fullName || !b.email) {
      return res.status(400).json({ message: 'fullName and email are required.' });
    }
    const email = b.email.trim().toLowerCase();
    const exists = await prisma.volunteer.findFirst({
      where: { email, archivedAt: null },
    });
    if (exists) {
      return res.status(409).json({ message: 'This email is already registered. Please contact the admin if you have questions.' });
    }

    const volunteer = await prisma.volunteer.create({
      data: {
        fullName: b.fullName,
        preferredName: b.preferredName || null,
        email,
        phone: b.phone || null,
        dateOfBirth: b.dateOfBirth ? new Date(b.dateOfBirth) : null,
        emergencyContact: b.emergencyContact || null,
        emergencyPhone: b.emergencyPhone || null,
        volunteerType: b.volunteerType || 'STUDENT',
        company: b.company || null,
        status: 'PENDING',
        sourceOfAwareness: b.sourceOfAwareness || null,
      },
    });
    res.status(201).json({
      message: 'Registration received! Our team will review your application.',
      id: volunteer.id,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
