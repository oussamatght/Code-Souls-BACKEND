const { app, request, startDb, stopDb, newPlayer, stageDef, answersFor, clearNode, content } = require('./helpers');
const { User } = require('../models/User');

let server;
beforeAll(async () => {
  server = await startDb();
});
afterAll(() => stopDb(server));

const W1 = content.stages.filter((s) => s.world === 'inferno-gate').sort((a, b) => a.order - b.order).map((s) => s.slug);
const wrongAnswers = (slug) => answersFor(slug).map((a, i, arr) => (a + 1) % stageDef(slug).challenge.quiz[i].options.length);

describe('world & stage access', () => {
  test('a new player sees 4 worlds with only the first unlocked', async () => {
    const { agent } = await newPlayer();
    const res = await agent.get('/api/worlds');
    expect(res.body.worlds.map((w) => w.unlocked)).toEqual([true, false, false, false]);
    expect((await agent.get('/api/worlds/abyssal-depths')).status).toBe(403);
  });

  test('only the first node of a world is available; the rest are locked', async () => {
    const { agent } = await newPlayer();
    const res = await agent.get('/api/worlds/inferno-gate');
    expect(res.body.nodes[0].status).toBe('available');
    expect(res.body.nodes.slice(1).every((n) => n.status === 'locked')).toBe(true);
    expect((await agent.post(`/api/play/${W1[1]}/start`).send({})).status).toBe(403);
    expect((await agent.get(`/api/stages/${W1[1]}`)).status).toBe(403);
  });

  test('stage payloads never contain quiz answers or hints', async () => {
    const { agent } = await newPlayer();
    const res = await agent.get(`/api/stages/${W1[0]}`);
    const json = JSON.stringify(res.body);
    expect(res.body.stage.challenge.quiz.length).toBeGreaterThan(0);
    expect(json).not.toMatch(/"answer"/);
    expect(json).not.toContain(stageDef(W1[0]).challenge.hints[0]);
  });
});

describe('codex', () => {
  test('lessons of unlocked worlds are readable; sealed worlds show titles only; no answers or hints leak', async () => {
    const { agent } = await newPlayer();
    const res = await agent.get('/api/codex');
    expect(res.status).toBe(200);
    const [w1, w2] = res.body.worlds;
    expect(w1.unlocked).toBe(true);
    expect(w1.entries.every((e) => e.lesson && Array.isArray(e.lesson.sections))).toBe(true);
    expect(w2.unlocked).toBe(false);
    expect(w2.entries.every((e) => e.lesson === null)).toBe(true);
    const json = JSON.stringify(res.body);
    expect(json).not.toMatch(/"answer"/);
    expect(json).not.toMatch(/"hints"/);
    expect(json).not.toContain(stageDef(W1[0]).challenge.hints[0]);
  });
});

describe('stage clear, stars and rewards', () => {
  test('a perfect clear grants 3 stars, full rewards, heals and unlocks the next node', async () => {
    const { agent } = await newPlayer();
    const before = (await agent.get('/api/player')).body.player;
    const result = await clearNode(agent, W1[0]);
    const def = stageDef(W1[0]);
    expect(result.status).toBe('cleared');
    expect(result.stars).toBe(3);
    expect(result.rewards).toMatchObject({ kind: 'first', gold: def.rewards.gold, iq: def.rewards.iq, diamonds: 1 });
    expect(result.player.stats.gold).toBe(before.stats.gold + def.rewards.gold + 25 + 30); // + first-steps & perfect-challenge achievements
    expect(result.player.stats.iq).toBe(86);
    expect(result.unlocked.next.slug).toBe(W1[1]);
    expect(result.achievements.map((a) => a.key)).toEqual(expect.arrayContaining(['first-steps', 'perfect-challenge']));
    const map = (await agent.get('/api/worlds/inferno-gate')).body.nodes;
    expect(map[0]).toMatchObject({ status: 'completed', stars: 3 });
    expect(map[1].status).toBe('available');
  });

  test('failing a quiz does not clear the stage and keeps the attempt open', async () => {
    const { agent } = await newPlayer();
    await agent.post(`/api/play/${W1[0]}/start`).send({});
    const res = await agent.post(`/api/play/${W1[0]}/submit`).send({ answers: wrongAnswers(W1[0]) });
    expect(res.body.status).toBe('failed');
    expect(res.body.grade.allPassed).toBe(false);
    const retry = await agent.post(`/api/play/${W1[0]}/submit`).send({ answers: answersFor(W1[0]) });
    expect(retry.body.status).toBe('cleared');
  });

  test('a hint without a token costs a star; tokens and equipment make hints free', async () => {
    const { agent } = await newPlayer();
    await agent.post(`/api/play/${W1[0]}/start`).send({});
    const h1 = await agent.post(`/api/play/${W1[0]}/hint`).send({});
    expect(h1.body.paidWith).toBe('token'); // new players start with 1 token
    expect(h1.body.hint).toBe(stageDef(W1[0]).challenge.hints[0]);
    const h2 = await agent.post(`/api/play/${W1[0]}/hint`).send({});
    expect(h2.body.paidWith).toBe('star');
    expect((await agent.post(`/api/play/${W1[0]}/hint`).send({})).status).toBe(400); // no more hints
    const res = await agent.post(`/api/play/${W1[0]}/submit`).send({ answers: answersFor(W1[0]) });
    expect(res.body.stars).toBe(2);
  });

  test('replaying a cleared stage pays only practice gold and no IQ', async () => {
    const { agent } = await newPlayer();
    await clearNode(agent, W1[0]);
    const replay = await clearNode(agent, W1[0]);
    expect(replay.rewards.kind).toBe('practice');
    expect(replay.rewards.iq).toBe(0);
    expect(replay.rewards.gold).toBe(Math.round(stageDef(W1[0]).rewards.gold * 0.15));
  });

  test('the server enforces the time limit', async () => {
    const { agent, email } = await newPlayer();
    await agent.post(`/api/play/${W1[0]}/start`).send({});
    await User.updateOne({ email }, { $set: { 'activeAttempt.startedAt': new Date(Date.now() - 3600_000) } });
    const res = await agent.post(`/api/play/${W1[0]}/submit`).send({ answers: answersFor(W1[0]) });
    expect(res.body.status).toBe('timeout');
    expect((await agent.get('/api/player')).body.player.summary.stagesCleared).toBe(0);
  });

  test('free checks are not available for quizzes or bosses', async () => {
    const { agent } = await newPlayer();
    await agent.post(`/api/play/${W1[0]}/start`).send({});
    expect((await agent.post(`/api/play/${W1[0]}/check`).send({ answers: [] })).status).toBe(400);
  });
});

describe('boss battles', () => {
  async function reachBoss() {
    const p = await newPlayer();
    for (const slug of W1.slice(0, 3)) await clearNode(p.agent, slug);
    return p;
  }
  const boss = () => W1[3];

  test('correct answers damage the boss; empty strikes let the boss hit back', async () => {
    const { agent } = await reachBoss();
    const def = stageDef(boss());
    await agent.post(`/api/play/${boss()}/start`).send({});
    const answers = answersFor(boss());
    const partial = answers.map((a, i) => (i < 3 ? a : (a + 1) % def.challenge.quiz[i].options.length));
    const s1 = await agent.post(`/api/play/${boss()}/submit`).send({ answers: partial });
    expect(s1.body.status).toBe('strike');
    expect(s1.body.damageDealt).toBe(def.boss.hp / 2);
    expect(s1.body.damageTaken).toBe(0);
    const s2 = await agent.post(`/api/play/${boss()}/submit`).send({ answers: partial });
    expect(s2.body.damageTaken).toBe(def.boss.attack);
    expect(s2.body.playerHp).toBe(100 - def.boss.attack);
    const win = await agent.post(`/api/play/${boss()}/submit`).send({ answers });
    expect(win.body.status).toBe('victory');
    expect(win.body.stars).toBe(2); // took damage
    expect(win.body.rewards.items.map((i) => i.slug)).toEqual(def.rewards.items);
  });

  test('armor reduces boss damage', async () => {
    const { agent, email } = await reachBoss();
    await User.updateOne({ email }, { $set: { 'stats.gold': 1000 } });
    await agent.post('/api/store/buy').send({ item: 'leather-tunic' });
    await agent.post('/api/inventory/equip').send({ item: 'leather-tunic' });
    await agent.post(`/api/play/${boss()}/start`).send({});
    const s = await agent.post(`/api/play/${boss()}/submit`).send({ answers: wrongAnswers(boss()) });
    expect(s.body.damageTaken).toBe(Math.round(stageDef(boss()).boss.attack * 0.9));
  });

  test('reaching 0 HP is a defeat, unless a Phoenix Feather revives you', async () => {
    const { agent, email } = await reachBoss();
    await User.updateOne({ email }, { $set: { 'stats.hp': 5, 'stats.hpUpdatedAt': new Date() }, $push: { inventory: { item: 'phoenix-feather', qty: 1 } } });
    await agent.post(`/api/play/${boss()}/start`).send({});
    const revived = await agent.post(`/api/play/${boss()}/submit`).send({ answers: wrongAnswers(boss()) });
    expect(revived.body).toMatchObject({ status: 'strike', revived: true, playerHp: 50 });
    await User.updateOne({ email }, { $set: { 'stats.hp': 5, 'stats.hpUpdatedAt': new Date() } });
    const dead = await agent.post(`/api/play/${boss()}/submit`).send({ answers: wrongAnswers(boss()) });
    expect(dead.body.status).toBe('defeat');
    expect((await agent.post(`/api/play/${boss()}/start`).send({})).status).toBe(400); // too wounded
  });
});

describe('progression across worlds', () => {
  test('defeating the final boss of world 1 unlocks world 2 and persists across logins', async () => {
    const { agent, email } = await newPlayer();
    let last;
    for (const slug of W1) last = await clearNode(agent, slug);
    expect(last.unlocked.worlds).toEqual([{ slug: 'abyssal-depths', name: 'Abyssal Depths' }]);
    expect(last.rewards.items.map((i) => i.slug)).toEqual(expect.arrayContaining(['inferno-crown']));

    const fresh = request.agent(app);
    await fresh.post('/api/auth/login').send({ email, password: 'password123' });
    const worlds = (await fresh.get('/api/worlds')).body.worlds;
    expect(worlds.map((w) => w.unlocked)).toEqual([true, true, false, false]);
    const player = (await fresh.get('/api/player')).body.player;
    expect(player.summary.stagesCleared + player.summary.bossesDefeated).toBe(W1.length);
    expect(player.inventory.map((i) => i.slug)).toEqual(expect.arrayContaining(['inferno-crown', 'packet-ward']));
    expect(player.stats.iq).toBeGreaterThan(85);
    const quests = (await fresh.get('/api/quests')).body;
    expect(quests.main[0]).toMatchObject({ key: 'main-inferno', complete: true, claimed: false });
    const claim = await fresh.post('/api/quests/main-inferno/claim').send({});
    expect(claim.status).toBe(200);
    expect((await fresh.post('/api/quests/main-inferno/claim').send({})).status).toBe(409);
  });
});

describe('store & inventory', () => {
  test('purchases are validated and charged on the server', async () => {
    const { agent } = await newPlayer();
    const store = (await agent.get('/api/store')).body;
    expect(store.items.some((i) => i.slug === 'inferno-crown')).toBe(false); // loot is not for sale
    const locked = store.items.find((i) => i.slug === 'obsidian-plate');
    expect(locked.available).toBe(false);
    expect((await agent.post('/api/store/buy').send({ item: 'obsidian-plate' })).status).toBe(403);
    expect((await agent.post('/api/store/buy').send({ item: 'chrono-amulet' })).status).toBe(400); // 100 gold < 300
    const buy = await agent.post('/api/store/buy').send({ item: 'health-potion' });
    expect(buy.status).toBe(200);
    expect(buy.body.player.stats.gold).toBe(60);
    expect(buy.body.player.inventory.find((i) => i.slug === 'health-potion').qty).toBe(2);
  });

  test('client-sent prices or quantities cannot be abused', async () => {
    const { agent } = await newPlayer();
    expect((await agent.post('/api/store/buy').send({ item: 'health-potion', qty: -5 })).status).toBe(400);
    expect((await agent.post('/api/store/buy').send({ item: 'health-potion', price: 0, qty: 3 })).status).toBe(400); // 120 > 100 gold
  });

  test('consumables, boosters and equipment have real effects', async () => {
    const { agent, email } = await newPlayer();
    await User.updateOne({ email }, { $set: { 'stats.gold': 2000, 'stats.hp': 30, 'stats.hpUpdatedAt': new Date() } });
    const potion = await agent.post('/api/inventory/use').send({ item: 'health-potion' });
    expect(potion.body.player.stats.hp).toBe(70);
    await agent.post('/api/store/buy').send({ item: 'midas-charm' });
    await agent.post('/api/inventory/use').send({ item: 'midas-charm' });
    const cleared = await clearNode(agent, W1[0]);
    expect(cleared.rewards.gold).toBe(stageDef(W1[0]).rewards.gold * 2);
    expect(cleared.player.buffs[0].charges).toBe(2);
    await agent.post('/api/store/buy').send({ item: 'chrono-amulet' });
    await agent.post('/api/inventory/equip').send({ item: 'chrono-amulet' });
    const start = await agent.post(`/api/play/${W1[1]}/start`).send({});
    expect(start.body.attempt.timeLimitSec).toBe(stageDef(W1[1]).challenge.timeLimitSec + 60);
    await agent.post('/api/store/buy').send({ item: 'time-crystal' });
    const crystal = await agent.post('/api/inventory/use').send({ item: 'time-crystal' });
    expect(crystal.body.message).toMatch(/\+90s/);
    expect((await agent.post('/api/inventory/unequip').send({ slot: 'accessory' })).status).toBe(400); // mid-challenge
  });

  test('non-stackable items cannot be bought twice; cosmetics equip into their slot', async () => {
    const { agent, email } = await newPlayer();
    await User.updateOne({ email }, { $set: { 'stats.gold': 1000 } });
    expect((await agent.post('/api/store/buy').send({ item: 'skin-crimson-knight' })).status).toBe(200);
    expect((await agent.post('/api/store/buy').send({ item: 'skin-crimson-knight' })).status).toBe(409);
    const eq = await agent.post('/api/inventory/equip').send({ item: 'skin-crimson-knight' });
    expect(eq.body.player.equipped.skin.slug).toBe('skin-crimson-knight');
    expect(eq.body.achievements.map((a) => a.key)).toContain('fashionista');
  });
});

describe('daily systems & settings', () => {
  test('daily reward can be claimed once per day', async () => {
    const { agent } = await newPlayer();
    const first = await agent.post('/api/player/daily-reward').send({});
    expect(first.status).toBe(200);
    expect(first.body.streak).toBe(1);
    expect((await agent.post('/api/player/daily-reward').send({})).status).toBe(409);
  });

  test('daily quests track today\'s activity', async () => {
    const { agent } = await newPlayer();
    await clearNode(agent, W1[0]);
    const quests = (await agent.get('/api/quests')).body;
    expect(quests.daily).toHaveLength(3);
    expect(quests.main).toHaveLength(4);
  });

  test('settings persist and difficulty changes rewards and timers', async () => {
    const { agent } = await newPlayer();
    const s = await agent.patch('/api/player/settings').send({ difficulty: 'hard', reducedMotion: true, editorFontSize: 16 });
    expect(s.body.player.settings).toMatchObject({ difficulty: 'hard', reducedMotion: true, editorFontSize: 16 });
    expect((await agent.patch('/api/player/settings').send({ difficulty: 'impossible' })).status).toBe(400);
    const start = await agent.post(`/api/play/${W1[0]}/start`).send({});
    expect(start.body.attempt.timeLimitSec).toBe(Math.round(stageDef(W1[0]).challenge.timeLimitSec * 0.75));
    const res = await agent.post(`/api/play/${W1[0]}/submit`).send({ answers: answersFor(W1[0]) });
    expect(res.body.rewards.gold).toBe(Math.round(stageDef(W1[0]).rewards.gold * 1.25));
  });

  test('playtime heartbeat cannot credit more time than really passed', async () => {
    const { agent } = await newPlayer();
    const hb = await agent.post('/api/player/heartbeat').send({ seconds: 120 });
    expect(hb.body.credited).toBeLessThanOrEqual(5);
  });
});
