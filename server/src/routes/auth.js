const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const env = require('../config/env');
const User = require('../models/User');
const Profile = require('../models/Profile');
const { protect } = require('../middleware/auth');

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { success: false, message: 'Too many attempts. Try again later.' } });
const sign = (u) => jwt.sign({ id: u._id, role: u.role }, env.jwtSecret, { expiresIn: env.jwtExpires });
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const bad = (res, message, status = 400) => res.status(status).json({ success: false, message });

router.post('/register', limiter, async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if ([name, email, password].some((v) => typeof v !== 'string')) return bad(res, 'Name, email and password are required');
    if (name.trim().length < 2) return bad(res, 'Name must be at least 2 characters');
    if (!emailRe.test(email)) return bad(res, 'Enter a valid email address');
    if (password.length < 8) return bad(res, 'Password must be at least 8 characters');

    if (await User.findOne({ email: email.toLowerCase().trim() })) return bad(res, 'An account with this email already exists', 409);

    const user = await User.create({
      name: name.trim(), email: email.toLowerCase().trim(), password: await bcrypt.hash(password, 12),
    });
    await Profile.create({ user: user._id });
    res.status(201).json({ success: true, data: { token: sign(user), user: publicUser(user) } });
  } catch (e) { next(e); }
});

router.post('/login', limiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string') return bad(res, 'Email and password are required');
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    // Same message for both cases so attackers can't tell which emails exist
    if (!user || !(await bcrypt.compare(password, user.password))) return bad(res, 'Invalid email or password', 401);
    res.json({ success: true, data: { token: sign(user), user: publicUser(user) } });
  } catch (e) { next(e); }
});

router.get('/me', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return bad(res, 'Account not found', 401);
    res.json({ success: true, data: { user: publicUser(user) } });
  } catch (e) { next(e); }
});

module.exports = router;
