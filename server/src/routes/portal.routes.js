import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { volunteerAuthMiddleware } from '../middleware/volunteerAuth.js';

const router = Router();
router.use(volunteerAuthMiddleware);

// GET /api/portal - own profile + stats
router.get('/', async (req, res, next) => {
  try {
    const volunteer = await prisma.volunteer.findUnique({
      where: { id: req.volunteer.id },
      include: {
        departments: { include: { department: true } },
        programs: { include: { program: true } },
      },
    });
    if (!volunteer) return res.status(401).json({ message: 'Account not found.' });

    const [assignments, registrations] = await Promise.all([
      prisma.assignment.aggregate({
        where: { volunteerId: volunteer.id },
        _sum: { hoursLogged: true },
        _count: true,
      }),
      prisma.eventRegistration.count({ where: { volunteerId: volunteer.id } }),
    ]);

    res.json({
      volunteer: {
        ...volunteer,
        departments: volunteer.departments.map((d) => d.department),
        programs: volunteer.programs.map((p) => p.program),
      },
      stats: {
        totalHours: assignments._sum.hoursLogged || 0,
        eventsAttended: assignments._count,
        registrations: registrations,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/portal/events - upcoming events + my application status
router.get('/events', async (req, res, next) => {
  try {
    const events = await prisma.event.findMany({
      where: { startDate: { gte: new Date() } },
      include: {
        department: true,
        program: true,
        _count: { select: { registrations: true } },
        registrations: { where: { volunteerId: req.volunteer.id }, select: { status: true, id: true } },
      },
      orderBy: { startDate: 'asc' },
    });
    res.json(
      events.map((e) => ({
        ...e,
        myRegistration: e.registrations[0] || null,
        registrations: undefined,
      })),
    );
  } catch (err) {
    next(err);
  }
});

// POST /api/portal/events/:id/apply
router.post('/events/:id/apply', async (req, res, next) => {
  try {
    const registration = await prisma.eventRegistration.upsert({
      where: { volunteerId_eventId: { volunteerId: req.volunteer.id, eventId: req.params.id } },
      create: { volunteerId: req.volunteer.id, eventId: req.params.id, status: 'APPLIED' },
      update: { status: 'APPLIED' },
    });
    res.status(201).json(registration);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/portal/events/:id/apply
router.delete('/events/:id/apply', async (req, res, next) => {
  try {
    await prisma.eventRegistration.deleteMany({
      where: { volunteerId: req.volunteer.id, eventId: req.params.id },
    });
    res.json({ message: 'Application withdrawn.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/portal/my-registrations
router.get('/my-registrations', async (req, res, next) => {
  try {
    const registrations = await prisma.eventRegistration.findMany({
      where: { volunteerId: req.volunteer.id },
      include: { event: { include: { department: true } } },
      orderBy: { appliedAt: 'desc' },
    });
    res.json(registrations);
  } catch (err) {
    next(err);
  }
});

// GET /api/portal/my-hours
router.get('/my-hours', async (req, res, next) => {
  try {
    const assignments = await prisma.assignment.findMany({
      where: { volunteerId: req.volunteer.id },
      include: { event: true, role: true },
      orderBy: { loggedAt: 'desc' },
    });
    const total = assignments.reduce((s, a) => s + (a.hoursLogged || 0), 0);
    res.json({ totalHours: total, assignments });
  } catch (err) {
    next(err);
  }
});

// ============================ SUPPORT TICKETS ============================

// GET /api/portal/support - my tickets with message threads
router.get('/support', async (req, res, next) => {
  try {
    const issues = await prisma.issueReport.findMany({
      where: { volunteerId: req.volunteer.id },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(issues);
  } catch (err) {
    next(err);
  }
});

// POST /api/portal/support - open a new ticket
router.post('/support', async (req, res, next) => {
  try {
    const { title, description, category = 'OTHER' } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required.' });
    }
    const volunteer = await prisma.volunteer.findUnique({ where: { id: req.volunteer.id } });
    const issue = await prisma.issueReport.create({
      data: {
        title,
        description,
        category,
        volunteerId: req.volunteer.id,
        messages: {
          create: {
            authorType: 'VOLUNTEER',
            authorName: volunteer?.fullName || req.volunteer.email || 'Volunteer',
            content: description,
          },
        },
      },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
    res.status(201).json(issue);
  } catch (err) {
    next(err);
  }
});

// POST /api/portal/support/:id/reply - volunteer replies in a ticket
router.post('/support/:id/reply', async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Message is required.' });
    }
    const issue = await prisma.issueReport.findFirst({
      where: { id: req.params.id, volunteerId: req.volunteer.id },
    });
    if (!issue) return res.status(404).json({ message: 'Ticket not found.' });
    const volunteer = await prisma.volunteer.findUnique({ where: { id: req.volunteer.id } });
    const message = await prisma.issueMessage.create({
      data: {
        issueId: issue.id,
        authorType: 'VOLUNTEER',
        authorName: volunteer?.fullName || req.volunteer.email || 'Volunteer',
        content: content.trim(),
      },
    });
    res.status(201).json(message);
  } catch (err) {
    next(err);
  }
});

// ============================ EVENT DOCUMENTS ============================

// GET /api/portal/documents - every document (event docs visible to all volunteers)
router.get('/documents', async (_req, res, next) => {
  try {
    const documents = await prisma.document.findMany({
      include: {
        event: { select: { id: true, title: true } },
        uploadedByVolunteer: { select: { id: true, fullName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(documents);
  } catch (err) {
    next(err);
  }
});

// POST /api/portal/documents - upload a link, only if the volunteer joined that event
router.post('/documents', async (req, res, next) => {
  try {
    const { title, description, fileUrl, fileType, eventId } = req.body;
    if (!title || !fileUrl) {
      return res.status(400).json({ message: 'Title and link are required.' });
    }
    if (!eventId) {
      return res.status(400).json({ message: 'Documents must belong to an event.' });
    }
    const joined = await prisma.eventRegistration.findFirst({
      where: { volunteerId: req.volunteer.id, eventId, status: { in: ['APPLIED', 'PENDING', 'CONFIRMED'] } },
    });
    if (!joined) {
      return res.status(403).json({ message: 'Only volunteers who joined this event can upload documents.' });
    }
    const doc = await prisma.document.create({
      data: {
        title,
        description: description || null,
        fileUrl,
        fileType: fileType || null,
        eventId,
        uploadedByVolunteerId: req.volunteer.id,
        isShared: true,
      },
    });
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
});

// ============================ PROFILE CHANGE REQUESTS ============================

// GET /api/portal/profile/requests - my change requests
router.get('/profile/requests', async (req, res, next) => {
  try {
    const requests = await prisma.profileChangeRequest.findMany({
      where: { volunteerId: req.volunteer.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json(requests);
  } catch (err) {
    next(err);
  }
});

// POST /api/portal/profile/requests - submit a change for admin approval
router.post('/profile/requests', async (req, res, next) => {
  try {
    const allowed = ['fullName', 'preferredName', 'email', 'phone', 'icNumber', 'company', 'dateOfBirth', 'emergencyContact', 'emergencyPhone', 'notes'];
    const requestedData = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) requestedData[key] = req.body[key] ?? null;
    }
    if (Object.keys(requestedData).length === 0) {
      return res.status(400).json({ message: 'No changes to submit.' });
    }
    // Only one pending request at a time.
    const pending = await prisma.profileChangeRequest.findFirst({
      where: { volunteerId: req.volunteer.id, status: 'PENDING' },
    });
    if (pending) {
      return res.status(409).json({ message: 'You already have a pending request awaiting approval.' });
    }
    const request = await prisma.profileChangeRequest.create({
      data: { volunteerId: req.volunteer.id, requestedData },
    });
    res.status(201).json(request);
  } catch (err) {
    next(err);
  }
});

export default router;
