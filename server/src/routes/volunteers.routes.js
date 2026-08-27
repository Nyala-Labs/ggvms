import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';
import { sendVolunteerApprovalEmail } from '../lib/email.js';

const router = Router();
router.use(authMiddleware);

const toDate = (v) => (v ? new Date(v) : null);

const volunteerInclude = {
  departments: { include: { department: true } },
  programs: { include: { program: true } },
};

// GET /api/volunteers?search=&type=&status=&archived=
router.get('/', async (req, res, next) => {
  try {
    const { search = '', type, status, archived } = req.query;
    const where = { archivedAt: archived === 'true' ? { not: null } : null };

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { preferredName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        { icNumber: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (type) where.volunteerType = type;
    if (status) where.status = status;

    const volunteers = await prisma.volunteer.findMany({
      where,
      include: { ...volunteerInclude, _count: { select: { assignments: true, registrations: true } } },
      orderBy: { createdAt: 'desc' },
    });
    const hours = await prisma.assignment.groupBy({
      by: ['volunteerId'],
      _sum: { hoursLogged: true },
    });
    const hourMap = Object.fromEntries(hours.map((h) => [h.volunteerId, h._sum.hoursLogged || 0]));

    res.json(
      volunteers.map((v) => ({
        ...v,
        totalHours: hourMap[v.id] || 0,
        departments: v.departments.map((d) => d.department),
        programs: v.programs.map((p) => p.program),
      })),
    );
  } catch (err) {
    next(err);
  }
});

// POST /api/volunteers
router.post('/', async (req, res, next) => {
  try {
    const b = req.body;
    if (!b.fullName) {
      return res.status(400).json({ message: 'fullName is required.' });
    }
    const data = {
      fullName: b.fullName,
      preferredName: b.preferredName || null,
      icNumber: b.icNumber || null,
      email: (b.email || '').trim().toLowerCase() || null,
      phone: b.phone || null,
      dateOfBirth: toDate(b.dateOfBirth),
      emergencyContact: b.emergencyContact || null,
      emergencyPhone: b.emergencyPhone || null,
      volunteerType: b.volunteerType || 'STUDENT',
      company: b.company || null,
      status: b.status || 'ACTIVE',
      sourceOfAwareness: b.sourceOfAwareness || null,
      orientationDate: toDate(b.orientationDate),
      shirtReceived: !!b.shirtReceived,
      notes: b.notes || null,
    };
    if (Array.isArray(b.departmentIds) && b.departmentIds.length) {
      data.departments = { create: b.departmentIds.map((departmentId) => ({ departmentId })) };
    }
    if (Array.isArray(b.programIds) && b.programIds.length) {
      data.programs = { create: b.programIds.map((programId) => ({ programId })) };
    }
    const volunteer = await prisma.volunteer.create({ data, include: volunteerInclude });
    res.status(201).json(volunteer);
  } catch (err) {
    next(err);
  }
});

// POST /api/volunteers/bulk-activate  (activate all selected PENDING volunteers)
router.post('/bulk-activate', async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'ids array is required.' });
    }

    // Find all PENDING volunteers among the selected ids
    const pending = await prisma.volunteer.findMany({
      where: { id: { in: ids }, status: 'PENDING' },
    });

    if (pending.length === 0) {
      return res.status(400).json({ message: 'No pending volunteers found among selected.' });
    }

    // Activate them all
    const result = await prisma.volunteer.updateMany({
      where: { id: { in: pending.map((v) => v.id) } },
      data: { status: 'ACTIVE' },
    });

    // Send approval emails (fire-and-forget, don't block response)
    for (const v of pending) {
      if (v.email) {
        sendVolunteerApprovalEmail(v).catch((e) => console.error('email error', e));
      }
    }

    res.json({ activated: result.count, ids: pending.map((v) => v.id) });
  } catch (err) {
    next(err);
  }
});

// GET /api/volunteers/:id
router.get('/:id', async (req, res, next) => {
  try {
    const volunteer = await prisma.volunteer.findUnique({
      where: { id: req.params.id },
      include: {
        ...volunteerInclude,
        registrations: { include: { event: true }, orderBy: { appliedAt: 'desc' } },
        assignments: {
          include: { event: true, role: true },
          orderBy: { loggedAt: 'desc' },
        },
        stories: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!volunteer) return res.status(404).json({ message: 'Volunteer not found.' });

    const totalHours = volunteer.assignments.reduce((s, a) => s + (a.hoursLogged || 0), 0);
    res.json({ ...volunteer, totalHours });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/volunteers/:id
router.patch('/:id', async (req, res, next) => {
  try {
    const existing = await prisma.volunteer.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: 'Volunteer not found.' });

    const b = req.body;
    const data = {};
    for (const key of [
      'fullName', 'preferredName', 'icNumber', 'email', 'phone', 'emergencyContact',
      'emergencyPhone', 'volunteerType', 'company', 'status', 'sourceOfAwareness',
      'shirtReceived', 'notes', 'avatarUrl',
    ]) {
      if (b[key] !== undefined) data[key] = b[key] ?? null;
    }
    for (const key of ['dateOfBirth', 'orientationDate']) {
      if (b[key] !== undefined) data[key] = toDate(b[key]);
    }
    if (Array.isArray(b.departmentIds)) {
      await prisma.volunteerDepartment.deleteMany({ where: { volunteerId: req.params.id } });
      data.departments = {
        create: b.departmentIds.map((departmentId) => ({ departmentId })),
      };
    }
    if (Array.isArray(b.programIds)) {
      await prisma.volunteerProgram.deleteMany({ where: { volunteerId: req.params.id } });
      data.programs = {
        create: b.programIds.map((programId) => ({ programId })),
      };
    }

    const volunteer = await prisma.volunteer.update({
      where: { id: req.params.id },
      data,
      include: volunteerInclude,
    });

    // Send approval email on PENDING -> ACTIVE transition.
    if (existing.status === 'PENDING' && volunteer.status === 'ACTIVE' && volunteer.email) {
      await sendVolunteerApprovalEmail(volunteer).catch((e) => console.error('email error', e));
    }
    res.json(volunteer);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/volunteers/:id  (soft delete via archivedAt)
router.delete('/:id', async (req, res, next) => {
  try {
    const existing = await prisma.volunteer.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: 'Volunteer not found.' });

    const archivedAt = existing.archivedAt ? null : new Date(); // toggle archive/unarchive
    await prisma.volunteer.update({ where: { id: req.params.id }, data: { archivedAt } });
    res.json({ message: archivedAt ? 'Volunteer archived.' : 'Volunteer restored.', archived: !!archivedAt });
  } catch (err) {
    next(err);
  }
});

// GET /api/volunteers/:id/hours
router.get('/:id/hours', async (req, res, next) => {
  try {
    const assignments = await prisma.assignment.findMany({
      where: { volunteerId: req.params.id },
      include: { event: true, role: true },
      orderBy: { loggedAt: 'desc' },
    });
    const total = assignments.reduce((s, a) => s + (a.hoursLogged || 0), 0);
    const byMonth = {};
    for (const a of assignments) {
      const key = new Date(a.loggedAt).toISOString().slice(0, 7);
      byMonth[key] = (byMonth[key] || 0) + (a.hoursLogged || 0);
    }
    res.json({
      totalHours: total,
      count: assignments.length,
      assignments,
      byMonth: Object.entries(byMonth).sort(([a], [b]) => a.localeCompare(b)),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
