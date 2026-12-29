const jwt = require('jsonwebtoken');
const env = require('../config/env');

// Protects a route: requires "Authorization: Bearer <token>"
exports.protect = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ success: false, message: 'Please log in to continue' });
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Session expired. Please log in again' });
  }
};

// Role-based access: router.get('/x', protect, requireRole('admin'), handler)
exports.requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ success: false, message: 'Not allowed' });
