require('dotenv').config();
const express = require('express');
const app = express();
const cors = require('cors');
const { connectDB } = require('./models/User');

const authRoutes = require('./routes/auth');
const gameRoutes = require('./routes/game');

// Allowed frontend origins: comma-separated CLIENT_URLS in .env, or these defaults
const allowedOrigins = (process.env.CLIENT_URLS || 'http://localhost:3000,https://gdg-hack-frontend.vercel.app')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''));

const corsOptions = {
  origin: (origin, callback) => {
    // allow non-browser clients (curl, Postman, tests) that send no Origin header
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.use(express.json());

// connect to DB
connectDB();

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/game', gameRoutes);

app.get('/', (req, res) => {
  res.send('GDG Hack Backend is running');
});

const PORT = process.env.PORT || 3000;

// start server only when run directly (not when required by tests)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });

  process.on('unhandledRejection', (err) => {
    console.error('Unhandled rejection:', err);
  });
}

module.exports = app;

