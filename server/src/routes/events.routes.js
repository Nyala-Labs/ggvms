import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware);

const toDate = (v) => (v ? new Date(v) : null);

const eventListInclude = {
  department: true,
  program: true,
  _count: { select: { registrations: true, assignments: true } },
};

// GET /api/events?upcoming=&departmentId=&programId=&search=
router.get('/', async (req, res, next) => {
  try {
    const { upcoming, departmentId, programId, search = '' } = req.query;
    const where = {};
    if (upcoming === 'true') where.startDate = { gte: new Date() };
    if (departmentId) where.departmentId = departmentId;
    if (programId) where.programId = programId;
    if (search) where.title = { contains: search, mode: 'insensitive' };

    const events = await prisma.event.findMany({
      where,
      include: eventListInclude,
      orderBy: { startDate: 'asc' },
    });
    res.json(events);
  } catch (err) {
    next(err);
  }
});

// POST /api/events
router.post('/', async (req, res, next) => {
  try {
    const b = req.body;
    if (!b.title || !b.startDate) {
      return res.status(400).json({ message: 'title and startDate are required.' });
    }
    const event = await prisma.event.create({
      data: {
        title: b.title,
        description: b.description || null,
        startDate: toDate(b.startDate),
        endDate: toDate(b.endDate),
        location: b.location || null,
        maxVolunteers: b.maxVolunteers ? Number(b.maxVolunteers) : null,
        departmentId: b.departmentId || null,
        programId: b.programId || null,
      },
      include: { department: true, program: true },
    });
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/events/registrations/:id  (MUST be before /:id route)
router.patch('/registrations/:id', async (req, res, next) => {
  try {
    const { status } = req.body;
    const valid = ['APPLIED', 'PENDING', 'CONFIRMED', 'NOT_JOINING'];
    if (!valid.includes(status)) {
      return res.status(400).json({ message: 'Invalid registration status.' });
    }
    const registration = await prisma.eventRegistration.update({
      where: { id: req.params.id },
      data: { status },
      include: { volunteer: true, event: true },
    });
    res.json(registration);
  } catch (err) {
    next(err);
  }
});

// GET /api/events/:id
router.get('/:id', async (req, res, next) => {
  try {
    const event = await prisma.event.findUnique({
      where: { id: req.params.id },
      include: {
        department: true,
        program: true,
        registrations: {
          include: { volunteer: true },
          orderBy: { appliedAt: 'asc' },
        },
        assignments: {
          include: { volunteer: true, role: true },
          orderBy: { loggedAt: 'desc' },
        },
      },
    });
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    const totalHours = event.assignments.reduce((s, a) => s + (a.hoursLogged || 0), 0);
    res.json({ ...event, totalHours });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/events/:id
router.patch('/:id', async (req, res, next) => {
  try {
    const b = req.body;
    const data = {};
    for (const key of ['title', 'description', 'location', 'departmentId', 'programId']) {
      if (b[key] !== undefined) data[key] = b[key] ?? null;
    }
    for (const key of ['startDate', 'endDate']) {
      if (b[key] !== undefined) data[key] = toDate(b[key]);
    }
    if (b.maxVolunteers !== undefined) data.maxVolunteers = b.maxVolunteers ? Number(b.maxVolunteers) : null;

    const event = await prisma.event.update({
      where: { id: req.params.id },
      data,
      include: { department: true, program: true },
    });
    res.json(event);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/events/:id
router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.event.delete({ where: { id: req.params.id } });
    res.json({ message: 'Event deleted.' });
  } catch (err) {
    // Foreign key guard: events with assignments/registrations can't be hard-deleted.
    if (err.code === 'P2003') {
      return res.status(409).json({
        message: 'This event has volunteers assigned or registered. Delete their assignments/registrations first.',
      });
    }
    next(err);
  }
});

export default router;
