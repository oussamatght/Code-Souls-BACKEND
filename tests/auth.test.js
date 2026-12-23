const { app, request, startDb, stopDb, newPlayer } = require('./helpers');
const { User } = require('../models/User');

let server;
beforeAll(async () => {
  server = await startDb();
});
afterAll(() => stopDb(server));

describe('authentication', () => {
  test('signup sets an httpOnly session cookie and returns the player profile', async () => {
    const res = await request(app).post('/api/auth/signup').send({ name: 'Ada', email: 'ada@test.dev', password: 'password123' });
    expect(res.status).toBe(201);
    const cookie = res.headers['set-cookie'].join(';');
    expect(cookie).toMatch(/cs_token=/);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(res.body.user).toMatchObject({ name: 'Ada', email: 'ada@test.dev', role: 'player' });
    expect(res.body.user.stats).toMatchObject({ hp: 100, iq: 85 });
    expect(res.body.user.password).toBeUndefined();
  });

  test('passwords are hashed in the database', async () => {
    const user = await User.findOne({ email: 'ada@test.dev' }).select('+password');
    expect(user.password).not.toBe('password123');
    expect(user.password).toMatch(/^\$2[aby]\$/);
  });

  test('duplicate emails are rejected with 409', async () => {
    const res = await request(app).post('/api/auth/signup').send({ name: 'Ada', email: 'ADA@test.dev', password: 'password123' });
    expect(res.status).toBe(409);
  });

  test('input is validated', async () => {
    const res = await request(app).post('/api/auth/signup').send({ name: 'A', email: 'not-an-email', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.details.length).toBeGreaterThan(0);
  });

  test('login with wrong password fails with a generic message', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'ada@test.dev', password: 'wrong-password' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });

  test('login → me → logout flow using the cookie', async () => {
    const agent = request.agent(app);
    expect((await agent.post('/api/auth/login').send({ email: 'ada@test.dev', password: 'password123' })).status).toBe(200);
    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('ada@test.dev');
    await agent.post('/api/auth/logout').send({});
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });

  test('bearer tokens also work for API clients', async () => {
    const login = await request(app).post('/api/auth/login').send({ email: 'ada@test.dev', password: 'password123' });
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${login.body.token}`);
    expect(me.status).toBe(200);
  });

  test('game routes require a session', async () => {
    expect((await request(app).get('/api/worlds')).status).toBe(401);
    expect((await request(app).get('/api/auth/me').set('Authorization', 'Bearer forged.token.value')).status).toBe(401);
  });

  test('admin routes require the admin role', async () => {
    const { agent } = await newPlayer();
    expect((await agent.get('/api/admin/stats')).status).toBe(403);
    expect((await agent.post('/api/admin/items').send({ slug: 'free-gold' })).status).toBe(403);
  });
});
