/**
 * Pure game rules: everything that decides stars, rewards, unlocks and stats.
 * Deterministic — no randomness anywhere.
 */
const IQ_MIN = 85;
const IQ_MAX = 160;
const HP_REGEN_SECONDS = 180; // +1 HP every 3 minutes
const STAGE_HEAL = 5;
const BOSS_HEAL = 25;
const STAR_GOLD = [0, 0.6, 0.8, 1];
const PRACTICE_GOLD = 0.15;
const DIFFICULTY = {
  easy: { time: 1.5, gold: 0.75 },
  normal: { time: 1, gold: 1 },
  hard: { time: 0.75, gold: 1.25 },
};

function todayStr(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function yesterdayStr(date = new Date()) {
  return todayStr(new Date(date.getTime() - 86_400_000));
}

function playerLevel(iq) {
  if (iq >= 145) return 'hero';
  if (iq >= 120) return 'senior';
  if (iq >= 100) return 'intermediate';
  return 'beginner';
}

/** Apply passive HP regeneration (lazy, computed from timestamps). */
function regenHp(user, now = new Date()) {
  const s = user.stats;
  const last = s.hpUpdatedAt ? new Date(s.hpUpdatedAt) : now;
  if (s.hp >= s.maxHp) {
    s.hpUpdatedAt = now;
    return;
  }
  const ticks = Math.floor((now - last) / 1000 / HP_REGEN_SECONDS);
  if (ticks > 0) {
    s.hp = Math.min(s.maxHp, s.hp + ticks);
    s.hpUpdatedAt = new Date(last.getTime() + ticks * HP_REGEN_SECONDS * 1000);
  }
}

/** Combined stats of equipped equipment. */
function loadout(user, itemsBySlug) {
  const total = { damageReduction: 0, timeBonusSec: 0, freeHints: 0, goldBonusPct: 0 };
  for (const slot of ['armor', 'weapon', 'accessory']) {
    const slug = user.equipped && user.equipped[slot];
    const item = slug && itemsBySlug[slug];
    if (!item || !item.effect || item.effect.type !== 'stats') continue;
    total.damageReduction += item.effect.damageReduction || 0;
    total.timeBonusSec += item.effect.timeBonusSec || 0;
    total.freeHints += item.effect.freeHints || 0;
    total.goldBonusPct += item.effect.goldBonusPct || 0;
  }
  total.damageReduction = Math.min(0.6, total.damageReduction);
  return total;
}

function progressMap(user) {
  const map = {};
  for (const p of user.progress) map[p.stage] = p;
  return map;
}

function isCleared(pmap, slug) {
  return Boolean(pmap[slug] && pmap[slug].clears > 0);
}

/**
 * World n is unlocked when the final boss of world n-1 is defeated.
 * @returns {Set<string>} unlocked world slugs
 */
function unlockedWorlds(user, data) {
  const pmap = progressMap(user);
  const set = new Set();
  for (const world of data.worlds) {
    if (world.order === 1) {
      set.add(world.slug);
      continue;
    }
    const prev = data.worlds.find((w) => w.order === world.order - 1);
    const finalBoss = prev && data.stagesByWorld[prev.slug].find((s) => s.isFinalBoss);
    if (prev && set.has(prev.slug) && finalBoss && isCleared(pmap, finalBoss.slug)) set.add(world.slug);
  }
  return set;
}

/** 'locked' | 'available' | 'completed' */
function stageStatus(stage, user, data, worldsUnlocked = unlockedWorlds(user, data)) {
  const pmap = progressMap(user);
  if (!worldsUnlocked.has(stage.world)) return 'locked';
  if (isCleared(pmap, stage.slug)) return 'completed';
  const list = data.stagesByWorld[stage.world];
  const idx = list.findIndex((s) => s.slug === stage.slug);
  if (idx <= 0) return 'available';
  return isCleared(pmap, list[idx - 1].slug) ? 'available' : 'locked';
}

function timeLimitFor(stage, user, itemsBySlug) {
  const diff = DIFFICULTY[user.settings.difficulty] || DIFFICULTY.normal;
  return Math.round(stage.challenge.timeLimitSec * diff.time) + loadout(user, itemsBySlug).timeBonusSec;
}

function elapsedSec(attempt, now = new Date()) {
  return Math.max(0, Math.round((now - new Date(attempt.startedAt)) / 1000));
}

function computeStars(stage, attempt, grade, elapsed) {
  let stars = 3;
  const par = stage.challenge.parTimeSec;
  if (stage.kind === 'boss') {
    if (attempt.damageTaken > 0) stars -= 1;
    if (attempt.hintsUsed > 0 || elapsed > par) stars -= 1;
  } else {
    if (elapsed > par) stars -= 1;
    if (attempt.hintsUsed > 0) stars -= 1;
    if (grade.ratio !== undefined && grade.ratio < 1) stars -= 1;
  }
  return Math.max(1, stars);
}

function consumeBuff(user, buff) {
  const b = user.buffs.find((x) => x.buff === buff && x.charges > 0);
  if (!b) return 1;
  b.charges -= 1;
  user.buffs = user.buffs.filter((x) => x.charges > 0);
  return b.value;
}

/** Rewards for clearing a stage — first clears pay fully, improvements pay the difference, replays pay a little. */
function computeRewards(stage, user, prev, stars, itemsBySlug) {
  const base = stage.rewards || {};
  const prevStars = prev ? prev.stars : 0;
  const firstClear = !prev || !prev.clears;
  const diff = DIFFICULTY[user.settings.difficulty] || DIFFICULTY.normal;
  const lo = loadout(user, itemsBySlug);

  let gold = 0;
  let iq = 0;
  let diamonds = 0;
  let items = [];
  let kind = 'practice';
  if (firstClear) {
    kind = 'first';
    gold = base.gold * STAR_GOLD[stars];
    iq = base.iq || 0;
    diamonds = (base.diamonds || 0) + (stars === 3 ? 1 : 0);
    items = base.items || [];
  } else if (stars > prevStars) {
    kind = 'improved';
    gold = base.gold * (STAR_GOLD[stars] - STAR_GOLD[prevStars]) + base.gold * PRACTICE_GOLD;
    diamonds = stars === 3 ? 1 : 0;
  } else {
    gold = base.gold * PRACTICE_GOLD;
  }

  gold = gold * diff.gold * (1 + lo.goldBonusPct / 100);
  const boosts = [];
  if (gold > 0) {
    const m = consumeBuff(user, 'gold_mult');
    if (m !== 1) boosts.push(`Gold x${m}`);
    gold *= m;
  }
  if (iq > 0) {
    const m = consumeBuff(user, 'iq_mult');
    if (m !== 1) boosts.push(`IQ x${m}`);
    iq *= m;
  }
  gold = Math.round(gold);
  iq = Math.round(iq);
  iq = Math.max(0, Math.min(iq, IQ_MAX - user.stats.iq));
  return { gold, iq, diamonds, items, kind, boosts };
}

module.exports = {
  IQ_MIN,
  IQ_MAX,
  HP_REGEN_SECONDS,
  STAGE_HEAL,
  BOSS_HEAL,
  DIFFICULTY,
  todayStr,
  yesterdayStr,
  playerLevel,
  regenHp,
  loadout,
  progressMap,
  isCleared,
  unlockedWorlds,
  stageStatus,
  timeLimitFor,
  elapsedSec,
  computeStars,
  computeRewards,
};
