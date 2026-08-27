import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, requireAdmin } from '../middleware/auth.js';

const router = Router();

const documentInclude = {
  event: { select: { id: true, title: true, startDate: true } },
  uploadedBy: { select: { id: true, name: true } },
  uploadedByVolunteer: { select: { id: true, fullName: true, email: true } },
};

// GET /api/documents (auth) - all documents + stories + events (for grouping by event)
router.get('/', authMiddleware, async (_req, res, next) => {
  try {
    const documents = await prisma.document.findMany({
      include: documentInclude,
      orderBy: { createdAt: 'desc' },
    });
    const stories = await prisma.volunteerStory.findMany({
      include: { volunteer: { select: { id: true, fullName: true, avatarUrl: true } } },
      orderBy: { createdAt: 'desc' },
    });
    const events = await prisma.event.findMany({
      select: { id: true, title: true, startDate: true },
      orderBy: { startDate: 'asc' },
    });
    res.json({ documents, stories, events });
  } catch (err) {
    next(err);
  }
});

// POST /api/documents (auth - admin upload for any event)
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const { title, description, fileUrl, fileType, isShared, eventId } = req.body;
    if (!title || !fileUrl) {
      return res.status(400).json({ message: 'title and fileUrl are required.' });
    }
    const doc = await prisma.document.create({
      data: {
        title,
        description: description || null,
        fileUrl,
        fileType: fileType || null,
        uploadedById: req.user.id,
        eventId: eventId || null,
        isShared: !!isShared,
      },
      include: documentInclude,
    });
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/documents/:id (admin)
router.delete('/:id', authMiddleware, requireAdmin, async (req, res, next) => {
  try {
    await prisma.document.delete({ where: { id: req.params.id } });
    res.json({ message: 'Document deleted.' });
  } catch (err) {
    next(err);
  }
});

// POST /api/stories (auth)
router.post('/stories', authMiddleware, async (req, res, next) => {
  try {
    const { volunteerId, title, content, imageUrl, isPublished } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'title and content are required.' });
    }
    const story = await prisma.volunteerStory.create({
      data: {
        volunteerId: volunteerId || null,
        title,
        content,
        imageUrl: imageUrl || null,
        isPublished: !!isPublished,
      },
    });
    res.status(201).json(story);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/stories/:id (auth)
router.patch('/stories/:id', authMiddleware, async (req, res, next) => {
  try {
    const b = req.body;
    const data = {};
    for (const key of ['title', 'content', 'imageUrl', 'volunteerId']) {
      if (b[key] !== undefined) data[key] = b[key] ?? null;
    }
    if (b.isPublished !== undefined) data.isPublished = !!b.isPublished;
    const story = await prisma.volunteerStory.update({ where: { id: req.params.id }, data });
    res.json(story);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/stories/:id (admin)
router.delete('/stories/:id', authMiddleware, requireAdmin, async (req, res, next) => {
  try {
    await prisma.volunteerStory.delete({ where: { id: req.params.id } });
    res.json({ message: 'Story deleted.' });
  } catch (err) {
    next(err);
  }
});

export default router;
