import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware, requireAdmin);

// GET /api/approvals?status= - list profile-change requests
router.get('/', async (req, res, next) => {
  try {
    const { status = 'PENDING' } = req.query;
    const requests = await prisma.profileChangeRequest.findMany({
      where: { status },
      include: {
        volunteer: {
          select: {
            id: true,
            fullName: true,
            preferredName: true,
            email: true,
            phone: true,
            icNumber: true,
            avatarUrl: true,
            company: true,
            volunteerType: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(requests);
  } catch (err) {
    next(err);
  }
});

// POST /api/approvals/:id/approve - apply the requested changes to the volunteer
router.post('/:id/approve', async (req, res, next) => {
  try {
    const request = await prisma.profileChangeRequest.findUnique({ where: { id: req.params.id } });
    if (!request) return res.status(404).json({ message: 'Request not found.' });
    if (request.status !== 'PENDING') {
      return res.status(409).json({ message: 'This request was already reviewed.' });
    }

    const data = request.requestedData || {};
    const dateFields = ['dateOfBirth'];
    const scalarFields = ['fullName', 'preferredName', 'email', 'phone', 'icNumber', 'company', 'emergencyContact', 'emergencyPhone', 'notes'];

    const update = {};
    for (const key of scalarFields) {
      if (data[key] !== undefined) update[key] = data[key] ?? null;
    }
    for (const key of dateFields) {
      if (data[key] !== undefined) update[key] = data[key] ? new Date(data[key]) : null;
    }

    if (Object.keys(update).length > 0) {
      await prisma.volunteer.update({ where: { id: request.volunteerId }, data: update });
    }

    const updated = await prisma.profileChangeRequest.update({
      where: { id: request.id },
      data: { status: 'APPROVED', reviewedAt: new Date(), adminNote: req.body?.adminNote || null },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// POST /api/approvals/:id/reject
router.post('/:id/reject', async (req, res, next) => {
  try {
    const request = await prisma.profileChangeRequest.findUnique({ where: { id: req.params.id } });
    if (!request) return res.status(404).json({ message: 'Request not found.' });
    if (request.status !== 'PENDING') {
      return res.status(409).json({ message: 'This request was already reviewed.' });
    }
    const updated = await prisma.profileChangeRequest.update({
      where: { id: request.id },
      data: { status: 'REJECTED', reviewedAt: new Date(), adminNote: req.body?.adminNote || null },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;
