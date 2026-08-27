import { verifyToken } from '../lib/jwt.js';

/** Requires a valid admin JWT. Attaches req.user = { id, role }. */
export function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const payload = token ? verifyToken(token) : null;

  if (!payload || payload.type === 'volunteer') {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  req.user = { id: payload.id, role: payload.role };
  next();
}

/** Requires ADMIN or SUPER_ADMIN. Must be used after authMiddleware. */
export function requireAdmin(req, res, next) {
  if (!req.user || !['ADMIN', 'SUPER_ADMIN'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Admin access required.' });
  }
  next();
}

/** Requires SUPER_ADMIN. Must be used after authMiddleware. */
export function requireSuperAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ message: 'Super admin access required.' });
  }
  next();
}
