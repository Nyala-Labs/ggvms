import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { UPLOADS_DIR } from './lib/storage.js';

import authRoutes from './routes/auth.routes.js';
import volunteerRoutes from './routes/volunteers.routes.js';
import metaRoutes from './routes/meta.routes.js';
import eventRoutes from './routes/events.routes.js';
import attendanceRoutes from './routes/attendance.routes.js';
import reportRoutes from './routes/reports.routes.js';
import issueRoutes from './routes/issues.routes.js';
import publicRoutes from './routes/public.routes.js';
import volunteerAuthRoutes from './routes/volunteerAuth.routes.js';
import portalRoutes from './routes/portal.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import documentRoutes from './routes/documents.routes.js';
import approvalRoutes from './routes/approvals.routes.js';

const app = express();

// ── Security headers ─────────────────────────────────────────
app.use(helmet());

// ── CORS ──────────────────────────────────────────────────────
// In production, restrict to your actual domain.
// CLIENT_URL is used for password-reset links; CORS origin can differ.
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
  : [process.env.CLIENT_URL || 'http://localhost:5173', 'http://localhost:5173'];

app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (curl, server-to-server, mobile apps).
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(null, false);
  },
  credentials: true,
}));

// ── Body parsing ──────────────────────────────────────────────
app.use(express.json({ limit: '2mb' }));

// Express 5 leaves req.body undefined when no JSON body is sent.
// Normalize it to {} so routes never crash reading req.body.x.
app.use((req, _res, next) => {
  req.body = req.body || {};
  next();
});

// ── Rate limiting ─────────────────────────────────────────────
// Global: 300 requests per minute per IP.
const globalLimiter = rateLimit({ windowMs: 60_000, max: 300, standardHeaders: true, legacyHeaders: false });
app.use('/api', globalLimiter);

// Strict: 30 attempts per minute for auth endpoints (brute-force protection).
const authLimiter = rateLimit({
  windowMs: 60_000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again later.' },
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/volunteer-auth/login', authLimiter);
app.use('/api/public/register', authLimiter);

// Upload: 20 uploads per minute.
const uploadLimiter = rateLimit({ windowMs: 60_000, max: 20, standardHeaders: true, legacyHeaders: false });
app.use('/api/upload', uploadLimiter);

// Local fallback for avatar uploads (Supabase Storage when configured).
app.use('/uploads', express.static(UPLOADS_DIR));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'gg-vms-api', time: new Date().toISOString() });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/volunteers', volunteerRoutes);
app.use('/api/meta', metaRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/volunteer-auth', volunteerAuthRoutes);
app.use('/api/portal', portalRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/approvals', approvalRoutes);

// 404 for unknown API routes
app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

// Central error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  // eslint-disable-next-line no-console
  console.error('[error]', err);

  // Map common Prisma errors to friendly responses
  if (err.code === 'P2002') {
    return res.status(409).json({ message: 'A record with this value already exists (unique constraint).' });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ message: 'The record was not found.' });
  }
  if (err.code === 'P2003') {
    return res.status(409).json({ message: 'This record is still referenced by other data.' });
  }

  const status = err.status || 500;
  const message = err.message || 'Internal server error.';
  res.status(status).json({ message });
});

export default app;
