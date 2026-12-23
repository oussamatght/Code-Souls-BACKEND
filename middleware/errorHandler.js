const logger = require('../utils/logger');
const { HttpError } = require('../utils/httpError');

function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, ...(err.details ? { details: err.details } : {}) });
  }
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Malformed JSON body' });
  }
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body too large' });
  }
  if (err && err.message === 'Not allowed by CORS') {
    return res.status(403).json({ message: 'Origin not allowed' });
  }
  if (err && err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }
  if (err && err.name === 'VersionError') {
    return res.status(409).json({ message: 'Your game state changed in another request. Please retry.' });
  }
  if (err && err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid identifier' });
  }
  if (err && err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate value' });
  }
  logger.error('Unhandled error', { method: req.method, url: req.originalUrl, error: err && err.stack });
  res.status(500).json({ message: 'Server error' });
}

function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    logger.info(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
}

module.exports = { notFoundHandler, errorHandler, requestLogger };
