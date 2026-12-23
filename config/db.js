const mongoose = require('mongoose');
const env = require('./env');
const logger = require('../utils/logger');

async function connectDB(uri = env.DATABASE_URL, dbName = env.DATABASE_NAME) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000, ...(dbName ? { dbName } : {}) });
  logger.info('MongoDB connected', { db: mongoose.connection.name });
  return mongoose.connection;
}

let pending = null;

/**
 * Connect once and reuse the connection. Serverless hosts (Vercel) have no startup hook,
 * so the first request of a cold instance opens the connection and later requests share it.
 */
function ensureDB() {
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose.connection);
  if (!pending) {
    pending = connectDB().catch((err) => {
      pending = null;
      throw err;
    });
  }
  return pending;
}

async function disconnectDB() {
  await mongoose.disconnect();
}

module.exports = { connectDB, ensureDB, disconnectDB };
