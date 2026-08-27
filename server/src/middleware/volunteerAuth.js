import { verifyToken } from '../lib/jwt.js';

/** Requires a valid volunteer portal JWT. Attaches req.volunteer = { id, email }. */
export function volunteerAuthMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const payload = token ? verifyToken(token) : null;

  if (!payload || payload.type !== 'volunteer') {
    return res.status(401).json({ message: 'Volunteer authentication required.' });
  }

  req.volunteer = { id: payload.id, email: payload.email };
  next();
}
