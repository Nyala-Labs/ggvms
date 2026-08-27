import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware);

const last12Months = () => {
  const months = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(d.toISOString().slice(0, 7));
  }
  return months;
};

// GET /api/reports/dashboard  (auth)
router.get('/dashboard', async (_req, res, next) => {
  try {
    const now = new Date();
    const [
      totalVolunteers,
      activeVolunteers,
      pendingVolunteers,
      hoursAgg,
      eventsCount,
      upcomingEvents,
      departmentsCount,
      programsCount,
      volunteerTypes,
      recentRegistrations,
    ] = await Promise.all([
      prisma.volunteer.count({ where: { archivedAt: null } }),
      prisma.volunteer.count({ where: { archivedAt: null, status: 'ACTIVE' } }),
      prisma.volunteer.count({ where: { archivedAt: null, status: 'PENDING' } }),
      prisma.assignment.aggregate({ _sum: { hoursLogged: true } }),
      prisma.event.count(),
      prisma.event.count({ where: { startDate: { gte: now } } }),
      prisma.department.count(),
      prisma.program.count(),
      prisma.volunteer.groupBy({
        by: ['volunteerType'],
        where: { archivedAt: null },
        _count: true,
      }),
      prisma.eventRegistration.findMany({
        take: 6,
        orderBy: { appliedAt: 'desc' },
        include: { volunteer: true, event: true },
      }),
    ]);

    res.json({
      totalVolunteers,
      activeVolunteers,
      pendingVolunteers,
      totalHours: hoursAgg._sum.hoursLogged || 0,
      eventsCount,
      upcomingEvents,
      departmentsCount,
      programsCount,
      volunteerTypes,
      recentRegistrations,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/hours?search=&eventId=&from=&to=  (auth)
router.get('/hours', async (req, res, next) => {
  try {
    const { search = '', eventId, from, to } = req.query;
    const where = {};
    if (eventId) where.eventId = eventId;
    if (from) where.loggedAt = { gte: new Date(from) };
    if (to) where.loggedAt = { ...(where.loggedAt || {}), lte: new Date(to) };

    const assignments = await prisma.assignment.findMany({
      where,
      include: { volunteer: true, event: true, role: true },
      orderBy: { loggedAt: 'desc' },
    });

    const map = new Map();
    for (const a of assignments) {
      const name = a.volunteer?.fullName || 'Unknown';
      if (search && !name.toLowerCase().includes(search.toLowerCase())) continue;
      const key = a.volunteerId;
      const entry = map.get(key) || {
        volunteerId: key,
        name,
        email: a.volunteer?.email || '',
        totalHours: 0,
        eventsCount: 0,
        roles: new Set(),
      };
      entry.totalHours += a.hoursLogged || 0;
      entry.eventsCount += 1;
      if (a.role) entry.roles.add(a.role.name);
      map.set(key, entry);
    }

    const rows = [...map.values()].map((e) => ({
      volunteerId: e.volunteerId,
      name: e.name,
      email: e.email,
      totalHours: Math.round(e.totalHours * 100) / 100,
      eventsCount: e.eventsCount,
      roles: [...e.roles].join(', '),
    }));
    rows.sort((a, b) => b.totalHours - a.totalHours);
    res.json({ rows, detail: assignments });
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/trends  (admin+)
router.get('/trends', requireAdmin, async (_req, res, next) => {
  try {
    const months = last12Months();
    const from = new Date(`${months[0]}-01T00:00:00`);

    const [assignments, volunteers] = await Promise.all([
      prisma.assignment.findMany({ where: { loggedAt: { gte: from } }, select: { hoursLogged: true, loggedAt: true } }),
      prisma.volunteer.findMany({ where: { createdAt: { gte: from } }, select: { createdAt: true } }),
    ]);

    const hours = months.map((m) => ({ month: m, hours: 0 }));
    const signups = months.map((m) => ({ month: m, count: 0 }));
    const idx = {};
    months.forEach((m, i) => (idx[m] = i));

    for (const a of assignments) {
      const key = new Date(a.loggedAt).toISOString().slice(0, 7);
      if (idx[key] !== undefined) hours[idx[key]].hours += a.hoursLogged || 0;
    }
    for (const v of volunteers) {
      const key = new Date(v.createdAt).toISOString().slice(0, 7);
      if (idx[key] !== undefined) signups[idx[key]].count += 1;
    }

    res.json({
      hours: hours.map((h) => ({ ...h, hours: Math.round(h.hours * 100) / 100 })),
      signups,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/top-volunteers  (admin+)
router.get('/top-volunteers', requireAdmin, async (_req, res, next) => {
  try {
    const assignments = await prisma.assignment.findMany({
      include: { volunteer: true, event: true, role: true },
    });
    const map = new Map();
    for (const a of assignments) {
      if (!a.volunteer) continue;
      const entry = map.get(a.volunteerId) || { volunteerId: a.volunteerId, name: a.volunteer.fullName, hours: 0, events: 0 };
      entry.hours += a.hoursLogged || 0;
      entry.events += 1;
      map.set(a.volunteerId, entry);
    }
    const rows = [...map.values()]
      .map((e) => ({ ...e, hours: Math.round(e.hours * 100) / 100 }))
      .sort((a, b) => b.hours - a.hours)
      .slice(0, 10);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/retention  (admin+)
router.get('/retention', requireAdmin, async (_req, res, next) => {
  try {
    const months = last12Months();
    const from = new Date(`${months[0]}-01T00:00:00`);
    const volunteers = await prisma.volunteer.findMany({ where: { createdAt: { gte: from } } });

    const idx = {};
    months.forEach((m, i) => (idx[m] = i));
    const rows = months.map((m) => ({ month: m, joined: 0, activeNow: 0 }));
    for (const v of volunteers) {
      const key = new Date(v.createdAt).toISOString().slice(0, 7);
      if (idx[key] !== undefined) {
        rows[idx[key]].joined += 1;
        if (v.status === 'ACTIVE' && !v.archivedAt) rows[idx[key]].activeNow += 1;
      }
    }
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

export default router;
