const env = require('./config/env');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const { connectDB, ensureDB } = require('./config/db');
const { notFoundHandler, errorHandler, requestLogger } = require('./middleware/errorHandler');
const logger = require('./utils/logger');

// Fail fast on missing secrets (no insecure fallbacks).
void env.JWT_SECRET;

const app = express();
app.set('trust proxy', 1);

const corsOptions = {
  origin: (origin, callback) => {
    // allow non-browser clients (curl, Postman, tests) that send no Origin header
    if (!origin || env.CLIENT_URLS.includes(origin)) return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  optionsSuccessStatus: 200,
};

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: '300kb' }));
app.use(cookieParser());
if (!env.isTest) app.use(requestLogger);

// CSRF mitigation: state-changing requests must be JSON (HTML forms cannot send application/json cross-site).
app.use((req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && req.headers['content-length'] !== '0' && req.body && Object.keys(req.body).length && !req.is('application/json')) {
    return res.status(415).json({ message: 'Content-Type must be application/json' });
  }
  next();
});

app.get('/', (req, res) => res.json({ name: 'Code Souls API', status: 'ok' }));

// Open the database connection on first use (needed on serverless hosts; a no-op once connected).
if (!env.isTest) {
  app.use('/api', (req, res, next) => {
    ensureDB().then(() => next(), next);
  });
}
app.get('/api/health', async (req, res) => {
  if (!env.isTest) await ensureDB().catch(() => {});
  res.json({ status: 'ok', db: require('mongoose').connection.readyState === 1 ? 'connected' : 'disconnected' });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api', require('./routes/game'));

app.use(notFoundHandler);
app.use(errorHandler);

// start server only when run directly (not when required by tests)
if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(env.PORT, () => logger.info(`Server is running on port ${env.PORT}`));
    })
    .catch((err) => {
      logger.error('Could not connect to MongoDB', { error: err.message });
      process.exit(1);
    });

  process.on('unhandledRejection', (err) => {
    logger.error('Unhandled rejection', { error: err && err.stack });
  });
}

module.exports = app;
