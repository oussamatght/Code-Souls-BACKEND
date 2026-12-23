const express = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const { rateLimit } = require('express-rate-limit');
const env = require('../config/env');
const { User } = require('../models/User');
const validate = require('../middleware/validate');
const { COOKIE_NAME, signToken, cookieOptions, requireAuth } = require('../middleware/auth');
const { loadData } = require('../services/data');
const { publicProfile } = require('../services/player');
const { conflict, unauthorized } = require('../utils/httpError');
const logger = require('../utils/logger');

const router = express.Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => env.isTest,
  message: { message: 'Too many attempts. Please wait a few minutes.' },
});

const email = z.string().trim().toLowerCase().email('Please enter a valid email').max(254);
const signupSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(40, 'Name must be at most 40 characters'),
  email,
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});
const loginSchema = z.object({ email, password: z.string().min(1, 'Password is required').max(128) });

async function respondWithSession(res, user, status = 200) {
  res.cookie(COOKIE_NAME, signToken(user), cookieOptions());
  const data = await loadData();
  // The token is also returned for non-browser API clients (tests, Postman). Browsers use the httpOnly cookie.
  res.status(status).json({ user: publicProfile(user, data), token: signToken(user) });
}

router.post('/signup', limiter, validate({ body: signupSchema }), async (req, res) => {
  const { name, email: mail, password } = req.body;
  if (await User.exists({ email: mail })) throw conflict('An account with this email already exists');
  const hash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email: mail,
    password: hash,
    role: env.ADMIN_EMAILS.includes(mail) ? 'admin' : 'player',
    inventory: [{ item: 'health-potion', qty: 1 }],
  });
  logger.info('New player', { id: String(user._id) });
  await respondWithSession(res, user, 201);
});

router.post('/login', limiter, validate({ body: loginSchema }), async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  // Same message for unknown email and wrong password (no account enumeration).
  if (!user || !(await bcrypt.compare(req.body.password, user.password))) throw unauthorized('Invalid email or password');
  user.lastActiveAt = new Date();
  await user.save();
  await respondWithSession(res, user);
});

router.post('/logout', (req, res) => {
  const { maxAge, ...opts } = cookieOptions(); // eslint-disable-line no-unused-vars
  res.clearCookie(COOKIE_NAME, opts);
  res.json({ message: 'Logged out' });
});

router.get('/me', requireAuth, async (req, res) => {
  const data = await loadData();
  res.json({ user: publicProfile(req.userDoc, data) });
});

module.exports = router;
