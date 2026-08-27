import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, requireAdmin, requireSuperAdmin } from '../middleware/auth.js';

const router = Router();

const issueInclude = {
  reportedBy: { select: { id: true, name: true, email: true } },
  volunteer: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
  messages: { orderBy: { createdAt: 'asc' } },
};

// GET /api/issues?status=  (admin+)
router.get('/', authMiddleware, requireAdmin, async (req, res, next) => {
  try {
    const { status } = req.query;
    const where = {};
    if (status) where.status = status;
    const issues = await prisma.issueReport.findMany({
      where,
      include: issueInclude,
      orderBy: { createdAt: 'desc' },
    });
    res.json(issues);
  } catch (err) {
    next(err);
  }
});

// POST /api/issues  (auth - admin-reported)
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const { title, description, category = 'BUG' } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'title and description are required.' });
    }
    const issue = await prisma.issueReport.create({
      data: { title, description, category, reportedById: req.user.id },
      include: issueInclude,
    });
    res.status(201).json(issue);
  } catch (err) {
    next(err);
  }
});

// POST /api/issues/:id/reply  (admin+) - reply inside a ticket thread
router.post('/:id/reply', authMiddleware, requireAdmin, async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Message is required.' });
    }
    const issue = await prisma.issueReport.findUnique({ where: { id: req.params.id } });
    if (!issue) return res.status(404).json({ message: 'Issue not found.' });
    const admin = await prisma.user.findUnique({ where: { id: req.user.id }, select: { name: true } });
    const message = await prisma.issueMessage.create({
      data: {
        issueId: issue.id,
        authorType: 'ADMIN',
        authorName: admin?.name || 'Admin',
        content: content.trim(),
      },
    });
    res.status(201).json(message);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/issues/:id  (admin+)
router.patch('/:id', authMiddleware, requireAdmin, async (req, res, next) => {
  try {
    const b = req.body;
    const data = {};
    if (b.status) data.status = b.status;
    if (b.category) data.category = b.category;
    const issue = await prisma.issueReport.update({
      where: { id: req.params.id },
      data,
      include: issueInclude,
    });
    res.json(issue);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/issues/:id  (super_admin)
router.delete('/:id', authMiddleware, requireSuperAdmin, async (req, res, next) => {
  try {
    await prisma.issueReport.delete({ where: { id: req.params.id } });
    res.json({ message: 'Issue deleted.' });
  } catch (err) {
    next(err);
  }
});

export default router;
