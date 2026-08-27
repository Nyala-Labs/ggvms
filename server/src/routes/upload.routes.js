import { Router } from 'express';
import multer from 'multer';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, requireAdmin } from '../middleware/auth.js';
import { uploadFile } from '../lib/storage.js';

const router = Router();
router.use(authMiddleware, requireAdmin);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed.'));
  },
});

// POST /api/upload/avatar/:volunteerId  (multipart/form-data, field: avatar)
router.post('/avatar/:volunteerId', upload.single('avatar'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded (field name: avatar).' });
    const volunteer = await prisma.volunteer.findUnique({ where: { id: req.params.volunteerId } });
    if (!volunteer) return res.status(404).json({ message: 'Volunteer not found.' });

    const uploaded = await uploadFile(req.file.buffer, {
      folder: 'avatars',
      filename: req.file.originalname,
    });
    // Local fallback returns a relative path — make it absolute so the client can load it.
    const avatarUrl = uploaded.startsWith('/')
      ? `${req.protocol}://${req.get('host')}${uploaded}`
      : uploaded;
    await prisma.volunteer.update({ where: { id: volunteer.id }, data: { avatarUrl } });
    res.json({ avatarUrl });
  } catch (err) {
    if (err.message === 'Only image files are allowed.') return res.status(400).json({ message: err.message });
    next(err);
  }
});

export default router;
