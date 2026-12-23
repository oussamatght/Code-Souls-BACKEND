process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-that-is-long-enough-for-tests-123456';

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { connectDB } = require('../config/db');
const { seed } = require('../scripts/seed');
const { invalidate } = require('../services/data');
const content = require('../content');
const app = require('../index');

async function startDb() {
  const server = await MongoMemoryServer.create();
  await connectDB(server.getUri());
  await seed();
  invalidate();
  return server;
}

async function stopDb(server) {
  await mongoose.disconnect();
  if (server) await server.stop();
}

let counter = 0;
/** Signs up a fresh player and returns a cookie-carrying agent. */
async function newPlayer(extra = {}) {
  counter += 1;
  const agent = request.agent(app);
  const email = `player${counter}_${Date.now()}@test.dev`;
  const res = await agent.post('/api/auth/signup').send({ name: `Player ${counter}`, email, password: 'password123', ...extra });
  if (res.status !== 201) throw new Error(`signup failed: ${res.status} ${JSON.stringify(res.body)}`);
  return { agent, email, user: res.body.user };
}

const stageDef = (slug) => content.stages.find((s) => s.slug === slug);
const answersFor = (slug) => stageDef(slug).challenge.quiz.map((q) => q.answer);

/** Reference solutions for the static-only code challenges used in tests. */
const solutions = {
  'w1-frontend-vs-backend': { html: '<h1>Code Soul rising</h1><p>Hello web</p><a href="https://developer.mozilla.org">MDN</a>' },
  'w1-final-inferno-lord': {
    html: '<h1>Gate Status</h1><ul><li>DNS</li><li>HTTP</li><li>CDN</li></ul><a href="https://docs.example.com">Docs</a><footer>ok</footer>',
  },
};

/** Clears a node with a perfect submission. */
async function clearNode(agent, slug) {
  const def = stageDef(slug);
  const start = await agent.post(`/api/play/${slug}/start`).send({});
  if (start.status !== 200) throw new Error(`start ${slug}: ${start.status} ${JSON.stringify(start.body)}`);
  const body = def.challenge.type === 'quiz' ? { answers: answersFor(slug) } : { files: solutions[slug] };
  const res = await agent.post(`/api/play/${slug}/submit`).send(body);
  if (res.status !== 200 || !['cleared', 'victory'].includes(res.body.status)) {
    throw new Error(`submit ${slug}: ${res.status} ${JSON.stringify(res.body.grade || res.body)}`);
  }
  return res.body;
}

module.exports = { app, request, startDb, stopDb, newPlayer, stageDef, answersFor, solutions, clearNode, content };
