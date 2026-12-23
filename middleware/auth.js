const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { User } = require('../models/User');
const { unauthorized, forbidden } = require('../utils/httpError');

const COOKIE_NAME = 'cs_token';

function signToken(user) {
  return jwt.sign({ id: String(user._id), role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAMESITE,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

function readToken(req) {
  if (req.cookies && req.cookies[COOKIE_NAME]) return req.cookies[COOKIE_NAME];
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7);
  return null;
}

/** Requires a valid session; loads the full user document into req.userDoc. */
async function requireAuth(req, res, next) {
  const token = readToken(req);
  if (!token) return next(unauthorized());
  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch {
    return next(unauthorized('Session expired, please log in again'));
  }
  const user = await User.findById(payload.id);
  if (!user) return next(unauthorized());
  req.user = String(user._id);
  req.userDoc = user;
  next();
}

function requireAdmin(req, res, next) {
  if (!req.userDoc || req.userDoc.role !== 'admin') return next(forbidden('Admin access required'));
  next();
}

module.exports = { COOKIE_NAME, signToken, cookieOptions, requireAuth, requireAdmin };
