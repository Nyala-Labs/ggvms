import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware);

const include = {
  volunteer: true,
  event: true,
  role: true,
};

// GET /api/attendance?eventId=&volunteerId=
router.get('/', async (req, res, next) => {
  try {
    const { eventId, volunteerId } = req.query;
    const where = {};
    if (eventId) where.eventId = eventId;
    if (volunteerId) where.volunteerId = volunteerId;

    const assignments = await prisma.assignment.findMany({
      where,
      include,
      orderBy: { loggedAt: 'desc' },
    });
    res.json(assignments);
  } catch (err) {
    next(err);
  }
});

// POST /api/attendance  (upsert by volunteerId + eventId + roleId)
router.post('/', async (req, res, next) => {
  try {
    const { volunteerId, eventId, roleId, hoursLogged = 0, notes } = req.body;
    if (!volunteerId || !eventId || !roleId) {
      return res.status(400).json({ message: 'volunteerId, eventId and roleId are required.' });
    }
    const hours = Number(hoursLogged) || 0;
    const assignment = await prisma.assignment.upsert({
      where: { volunteerId_eventId_roleId: { volunteerId, eventId, roleId } },
      create: { volunteerId, eventId, roleId, hoursLogged: hours, notes: notes || null },
      update: { hoursLogged: hours, notes: notes || null },
      include,
    });
    res.status(201).json(assignment);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/attendance/:id
router.patch('/:id', async (req, res, next) => {
  try {
    const b = req.body;
    const data = {};
    if (b.hoursLogged !== undefined) data.hoursLogged = Number(b.hoursLogged) || 0;
    if (b.notes !== undefined) data.notes = b.notes || null;
    if (b.roleId !== undefined) data.roleId = b.roleId;

    const assignment = await prisma.assignment.update({
      where: { id: req.params.id },
      data,
      include,
    });
    res.json(assignment);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/attendance/:id
router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.assignment.delete({ where: { id: req.params.id } });
    res.json({ message: 'Attendance record deleted.' });
  } catch (err) {
    next(err);
  }
});

export default router;
