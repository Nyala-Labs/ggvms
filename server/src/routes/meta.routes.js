import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware);

// GET /api/meta/departments
router.get('/departments', async (_req, res, next) => {
  try {
    const items = await prisma.department.findMany({
      include: { _count: { select: { volunteers: true, events: true } } },
      orderBy: { name: 'asc' },
    });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

// GET /api/meta/programs
router.get('/programs', async (_req, res, next) => {
  try {
    const items = await prisma.program.findMany({
      include: { _count: { select: { volunteers: true, events: true } } },
      orderBy: { name: 'asc' },
    });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

// GET /api/meta/roles
router.get('/roles', async (_req, res, next) => {
  try {
    const items = await prisma.role.findMany({
      include: { _count: { select: { assignments: true } } },
      orderBy: { name: 'asc' },
    });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

export default router;
