/** Player-facing game API. Every route requires a session; the server is the authority on all game state. */
const express = require('express');
const { z } = require('zod');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { loadData } = require('../services/data');
const rules = require('../services/rules');
const play = require('../services/play');
const shop = require('../services/shop');
const { publicProfile } = require('../services/player');
const { questList } = require('../services/summary');
const { notFound, forbidden } = require('../utils/httpError');

const router = express.Router();
router.use(requireAuth);

/** Runs a state-changing action, saves the player, and returns the result plus the fresh profile. */
function action(fn) {
  return async (req, res) => {
    const data = await loadData();
    const result = await fn(req.userDoc, data, req);
    await req.userDoc.save();
    res.json({ ...result, player: publicProfile(req.userDoc, data) });
  };
}

const slugParam = z.object({ slug: z.string().regex(/^[a-z0-9-]{1,80}$/, 'Invalid slug') });
const code = z.string().max(60_000).optional().default('');
const submissionSchema = z.object({
  files: z.object({ html: code, css: code, js: code }).optional().default({}),
  answers: z.array(z.number().int().min(-1).max(10)).max(20).optional().default([]),
  clientResults: z.record(z.string().max(40), z.boolean()).optional().default({}),
});

// ── Content ────────────────────────────────────────────────────────────
router.get('/worlds', async (req, res) => {
  const data = await loadData();
  const user = req.userDoc;
  const unlocked = rules.unlockedWorlds(user, data);
  const pmap = rules.progressMap(user);
  res.json({
    worlds: data.worlds.map((w) => {
      const list = data.stagesByWorld[w.slug] || [];
      return {
        slug: w.slug,
        order: w.order,
        name: w.name,
        theme: w.theme,
        level: w.level,
        subject: w.subject,
        tagline: w.tagline,
        palette: w.palette,
        unlocked: unlocked.has(w.slug),
        cleared: list.filter((s) => rules.isCleared(pmap, s.slug)).length,
        total: list.length,
        stars: list.reduce((n, s) => n + ((pmap[s.slug] && pmap[s.slug].stars) || 0), 0),
        maxStars: list.length * 3,
        bosses: list.filter((s) => s.kind === 'boss').length,
      };
    }),
  });
});

router.get('/worlds/:slug', validate({ params: slugParam }), async (req, res) => {
  const data = await loadData();
  const user = req.userDoc;
  const world = data.worldsBySlug[req.params.slug];
  if (!world) throw notFound('World not found');
  const unlocked = rules.unlockedWorlds(user, data);
  if (!unlocked.has(world.slug)) throw forbidden('This world is still sealed. Defeat the final boss of the previous world.');
  const pmap = rules.progressMap(user);
  res.json({
    world: { ...world, _id: undefined, introSeen: user.flags.worldIntrosSeen.includes(world.slug) },
    nodes: data.stagesByWorld[world.slug].map((s) => ({
      slug: s.slug,
      order: s.order,
      kind: s.kind,
      isFinalBoss: s.isFinalBoss,
      title: s.title,
      description: s.description,
      difficulty: s.difficulty,
      tags: s.tags,
      type: s.challenge.type,
      boss: s.kind === 'boss' ? { name: s.boss.name, sprite: s.boss.sprite, color: s.boss.color } : null,
      rewards: { gold: s.rewards.gold, iq: s.rewards.iq, diamonds: s.rewards.diamonds, items: (s.rewards.items || []).length },
      status: rules.stageStatus(s, user, data, unlocked),
      stars: (pmap[s.slug] && pmap[s.slug].stars) || 0,
    })),
  });
});

router.get('/stages/:slug', validate({ params: slugParam }), async (req, res) => {
  const data = await loadData();
  const stage = data.stagesBySlug[req.params.slug];
  if (!stage) throw notFound('Stage not found');
  const pub = play.publicStage(stage, req.userDoc, data);
  if (pub.status === 'locked') throw forbidden('This stage is still locked. Clear the previous one first.');
  const a = req.userDoc.activeAttempt;
  res.json({ stage: pub, attempt: a && a.stage === stage.slug ? play.publicAttempt(a, stage) : null });
});

/** The codex: every lesson of the unlocked worlds (lessons hold no answers), titles only for sealed worlds. */
router.get('/codex', async (req, res) => {
  const data = await loadData();
  const user = req.userDoc;
  const unlocked = rules.unlockedWorlds(user, data);
  const pmap = rules.progressMap(user);
  res.json({
    worlds: data.worlds.map((w) => {
      const open = unlocked.has(w.slug);
      return {
        slug: w.slug,
        order: w.order,
        name: w.name,
        theme: w.theme,
        subject: w.subject,
        palette: w.palette,
        unlocked: open,
        entries: (data.stagesByWorld[w.slug] || []).map((s) => ({
          slug: s.slug,
          order: s.order,
          kind: s.kind,
          title: s.kind === 'boss' && s.boss.name !== s.title ? `${s.boss.name}: ${s.title}` : s.title,
          tags: s.tags || [],
          cleared: rules.isCleared(pmap, s.slug),
          lesson: open ? s.lesson || { sections: [], keyPoints: [] } : null,
        })),
      };
    }),
  });
});

// ── Play ───────────────────────────────────────────────────────────────
router.post('/play/:slug/start', validate({ params: slugParam }), action((u, d, req) => play.start(u, d, req.params.slug)));
router.post('/play/:slug/hint', validate({ params: slugParam }), action((u, d, req) => play.hint(u, d, req.params.slug)));
router.post('/play/:slug/abandon', validate({ params: slugParam }), action((u, d, req) => play.abandon(u, d, req.params.slug)));
router.post('/play/:slug/submit', validate({ params: slugParam, body: submissionSchema }), action((u, d, req) => play.submit(u, d, req.params.slug, req.body)));
router.post('/play/:slug/check', validate({ params: slugParam, body: submissionSchema }), async (req, res) => {
  const data = await loadData();
  res.json(play.check(req.userDoc, data, req.params.slug, req.body));
});

// ── Store & inventory ──────────────────────────────────────────────────
router.get('/store', async (req, res) => {
  const data = await loadData();
  res.json({ items: shop.catalog(req.userDoc, data), wallet: { gold: req.userDoc.stats.gold, diamonds: req.userDoc.stats.diamonds } });
});
router.post(
  '/store/buy',
  validate({ body: z.object({ item: z.string().regex(/^[a-z0-9-]{1,60}$/), qty: z.number().int().min(1).max(20).optional().default(1) }) }),
  action((u, d, req) => shop.buy(u, d, req.body.item, req.body.qty)),
);
const itemBody = z.object({ item: z.string().regex(/^[a-z0-9-]{1,60}$/) });
router.post('/inventory/use', validate({ body: itemBody }), action((u, d, req) => shop.useItem(u, d, req.body.item)));
router.post('/inventory/equip', validate({ body: itemBody }), action((u, d, req) => shop.equip(u, d, req.body.item)));
router.post(
  '/inventory/unequip',
  validate({ body: z.object({ slot: z.enum(['armor', 'weapon', 'accessory', 'skin', 'aura', 'victory']) }) }),
  action((u, d, req) => shop.unequip(u, req.body.slot)),
);

// ── Player ─────────────────────────────────────────────────────────────
router.get('/player', async (req, res) => {
  const data = await loadData();
  res.json({ player: publicProfile(req.userDoc, data) });
});

router.patch(
  '/player/settings',
  validate({
    body: z
      .object({
        sfx: z.boolean(),
        volume: z.number().int().min(0).max(100),
        reducedMotion: z.boolean(),
        editorFontSize: z.number().int().min(11).max(22),
        difficulty: z.enum(['easy', 'normal', 'hard']),
      })
      .partial()
      .strict(),
  }),
  action((u, d, req) => {
    if (req.body.difficulty && u.activeAttempt && u.activeAttempt.stage) {
      throw forbidden('Finish or abandon your current challenge before changing difficulty');
    }
    Object.assign(u.settings, req.body);
    return { settings: u.settings };
  }),
);

router.post(
  '/player/flags',
  validate({ body: z.object({ introSeen: z.boolean().optional(), worldIntroSeen: z.string().regex(/^[a-z0-9-]{1,80}$/).optional() }).strict() }),
  action((u, d, req) => {
    if (req.body.introSeen) u.flags.introSeen = true;
    const w = req.body.worldIntroSeen;
    if (w && d.worldsBySlug[w] && !u.flags.worldIntrosSeen.includes(w)) u.flags.worldIntrosSeen.push(w);
    return { flags: u.flags };
  }),
);

/** Playtime heartbeat. The server caps credited time by the real time elapsed since the last beat. */
router.post(
  '/player/heartbeat',
  validate({ body: z.object({ seconds: z.number().int().min(1).max(120) }) }),
  action((u, d, req) => {
    const now = new Date();
    const sinceLast = Math.max(0, Math.round((now - new Date(u.lastActiveAt || now)) / 1000));
    const credited = Math.min(req.body.seconds, sinceLast);
    u.playtimeSec += credited;
    u.lastActiveAt = now;
    return { credited };
  }),
);

router.post('/player/daily-reward', action((u, d) => shop.claimDailyReward(u, d)));

router.get('/quests', async (req, res) => {
  const data = await loadData();
  res.json(questList(req.userDoc, data));
});
router.post('/quests/:key/claim', validate({ params: z.object({ key: z.string().regex(/^[a-z0-9-]{1,60}$/) }) }), action((u, d, req) => shop.claimQuest(u, d, req.params.key)));

module.exports = router;
