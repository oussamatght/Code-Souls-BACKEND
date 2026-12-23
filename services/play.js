/**
 * Gameplay: start → (hint) → (check) → submit.
 * The server owns the clock, hints, boss HP, player HP, stars and rewards.
 */
const rules = require('./rules');
const { grade } = require('./validator');
const { ensureDaily, grant, awardAchievements, summarize } = require('./summary');
const { publicItem } = require('./player');
const { badRequest, forbidden, notFound, conflict } = require('../utils/httpError');

const GRACE_SEC = 10;

/** Stage data safe to send to the client: no quiz answers, no hints. */
function publicStage(stage, user, data) {
  const ch = stage.challenge;
  const pmap = rules.progressMap(user);
  const prog = pmap[stage.slug];
  const world = data.worldsBySlug[stage.world];
  const list = data.stagesByWorld[stage.world];
  const idx = list.findIndex((s) => s.slug === stage.slug);
  return {
    slug: stage.slug,
    world: { slug: world.slug, name: world.name, theme: world.theme, order: world.order, palette: world.palette },
    order: stage.order,
    kind: stage.kind,
    isFinalBoss: stage.isFinalBoss,
    title: stage.title,
    description: stage.description,
    objectives: stage.objectives || [],
    tags: stage.tags || [],
    difficulty: stage.difficulty,
    lesson: stage.lesson || { sections: [], keyPoints: [] },
    challenge: {
      type: ch.type,
      runtime: ch.runtime || 'web',
      editors: ch.editors || [],
      instructions: ch.instructions,
      starter: ch.starter || { html: '', css: '', js: '' },
      tests: (ch.tests || []).map((tst) => ({ ...tst })),
      quiz: (ch.quiz || []).map((qq) => ({ question: qq.question, options: qq.options })),
      passRatio: ch.passRatio,
      hintCount: (ch.hints || []).length,
      parTimeSec: ch.parTimeSec,
      timeLimitSec: rules.timeLimitFor(stage, user, data.itemsBySlug),
    },
    rewards: { ...stage.rewards, items: (stage.rewards.items || []).map((s) => publicItem(data.itemsBySlug[s])).filter(Boolean) },
    boss: stage.kind === 'boss' ? stage.boss : null,
    status: rules.stageStatus(stage, user, data),
    progress: prog ? { stars: prog.stars, bestTimeSec: prog.bestTimeSec, attempts: prog.attempts, clears: prog.clears } : null,
    next: list[idx + 1] ? { slug: list[idx + 1].slug, kind: list[idx + 1].kind } : null,
  };
}

function publicAttempt(attempt, stage) {
  if (!attempt) return null;
  return {
    stage: attempt.stage,
    kind: attempt.kind,
    startedAt: attempt.startedAt,
    timeLimitSec: attempt.timeLimitSec + attempt.timeBonusSec,
    elapsedSec: rules.elapsedSec(attempt),
    hintsUsed: attempt.hintsUsed,
    hints: (stage.challenge.hints || []).slice(0, attempt.hintsRevealed),
    hintCount: (stage.challenge.hints || []).length,
    freeHintsLeft: attempt.freeHintsLeft,
    bossHp: attempt.bossHp,
    bossMaxHp: attempt.bossMaxHp,
    damageTaken: attempt.damageTaken,
    bestPassed: attempt.bestPassed,
    strikes: attempt.strikes,
  };
}

function getStageOr404(data, slug) {
  const stage = data.stagesBySlug[slug];
  if (!stage) throw notFound('Stage not found');
  return stage;
}

function requireActive(user, stage) {
  const a = user.activeAttempt;
  if (!a || a.stage !== stage.slug) throw conflict('No active attempt for this stage. Start it first.');
  return a;
}

function isExpired(attempt, now = new Date()) {
  return rules.elapsedSec(attempt, now) > attempt.timeLimitSec + attempt.timeBonusSec + GRACE_SEC;
}

function ensureProgress(user, stage) {
  let p = user.progress.find((x) => x.stage === stage.slug);
  if (!p) {
    user.progress.push({ stage: stage.slug, world: stage.world, kind: stage.kind, stars: 0, attempts: 0, clears: 0 });
    p = user.progress[user.progress.length - 1];
  }
  return p;
}

function start(user, data, slug) {
  const stage = getStageOr404(data, slug);
  if (rules.stageStatus(stage, user, data) === 'locked') throw forbidden('This stage is still locked. Clear the previous one first.');
  rules.regenHp(user);
  const now = new Date();
  const current = user.activeAttempt;
  // Resume an unexpired attempt on the same stage (survives page refreshes).
  if (current && current.stage === slug && !isExpired(current, now)) {
    return { stage: publicStage(stage, user, data), attempt: publicAttempt(current, stage), resumed: true };
  }
  if (stage.kind === 'boss' && user.stats.hp <= 0) {
    throw badRequest('You are too wounded to fight. Rest (HP regenerates over time) or drink a potion.');
  }
  const lo = rules.loadout(user, data.itemsBySlug);
  const bossHp = stage.kind === 'boss' ? stage.boss.hp : null;
  user.activeAttempt = {
    stage: slug,
    kind: stage.kind,
    startedAt: now,
    timeLimitSec: rules.timeLimitFor(stage, user, data.itemsBySlug),
    timeBonusSec: 0,
    hintsUsed: 0,
    hintsRevealed: 0,
    freeHintsLeft: lo.freeHints,
    bossHp,
    bossMaxHp: bossHp,
    damageTaken: 0,
    bestPassed: 0,
    strikes: 0,
  };
  ensureProgress(user, stage).attempts += 1;
  return { stage: publicStage(stage, user, data), attempt: publicAttempt(user.activeAttempt, stage), resumed: false };
}

function hint(user, data, slug) {
  const stage = getStageOr404(data, slug);
  const a = requireActive(user, stage);
  const hints = stage.challenge.hints || [];
  if (a.hintsRevealed >= hints.length) throw badRequest('No more hints for this challenge.');
  let paidWith = 'star';
  if (a.freeHintsLeft > 0) {
    a.freeHintsLeft -= 1;
    paidWith = 'equipment';
  } else if (user.stats.hintTokens > 0) {
    user.stats.hintTokens -= 1;
    paidWith = 'token';
  } else {
    a.hintsUsed += 1;
  }
  a.hintsRevealed += 1;
  user.counters.hintsUsed += 1;
  return { hint: hints[a.hintsRevealed - 1], paidWith, attempt: publicAttempt(a, stage), hintTokens: user.stats.hintTokens };
}

/** Free feedback on a regular code stage. Not available for quizzes (would leak answers) or bosses (every strike counts). */
function check(user, data, slug, submission) {
  const stage = getStageOr404(data, slug);
  requireActive(user, stage);
  if (stage.challenge.type !== 'code') throw badRequest('Quizzes are graded on submit.');
  if (stage.kind === 'boss') throw badRequest('Boss fights have no free checks — every submission is a strike.');
  return grade(stage, submission);
}

function finishAttempt(user) {
  user.activeAttempt = null;
}

function complete(user, data, stage, attempt, result, elapsed) {
  const prog = ensureProgress(user, stage);
  const prevSnapshot = { stars: prog.stars, clears: prog.clears };
  const stars = rules.computeStars(stage, attempt, result, elapsed);
  const before = new Set(rules.unlockedWorlds(user, data));

  const rewards = rules.computeRewards(stage, user, prevSnapshot, stars, data.itemsBySlug);
  grant(user, { gold: rewards.gold, diamonds: rewards.diamonds, items: rewards.items });
  user.stats.iq = Math.min(rules.IQ_MAX, user.stats.iq + rewards.iq);
  const heal = stage.kind === 'boss' ? rules.BOSS_HEAL : rules.STAGE_HEAL;
  const hpBefore = user.stats.hp;
  user.stats.hp = Math.min(user.stats.maxHp, user.stats.hp + heal);

  prog.stars = Math.max(prog.stars, stars);
  prog.bestTimeSec = prog.bestTimeSec ? Math.min(prog.bestTimeSec, elapsed) : elapsed;
  prog.clears += 1;
  if (!prog.firstClearedAt) prog.firstClearedAt = new Date();

  const daily = ensureDaily(user);
  if (stage.kind === 'boss') daily.bossesDefeated += 1;
  else daily.stagesCleared += 1;
  daily.starsEarned += stars;
  if (stars === 3) daily.perfectClears += 1;
  if (attempt.hintsRevealed === 0) daily.noHintClears += 1;
  if (user.settings.difficulty === 'hard') user.counters.hardClears += 1;
  if (stage.kind === 'boss' && attempt.damageTaken === 0) user.counters.flawlessBosses += 1;

  finishAttempt(user);

  const after = rules.unlockedWorlds(user, data);
  const newWorlds = [...after].filter((w) => !before.has(w)).map((slug) => ({ slug, name: data.worldsBySlug[slug].name }));
  const list = data.stagesByWorld[stage.world];
  const next = list[list.findIndex((s) => s.slug === stage.slug) + 1] || null;
  const achievements = awardAchievements(user, data);

  return {
    stars,
    previousStars: prevSnapshot.stars,
    elapsedSec: elapsed,
    rewards: { ...rewards, items: rewards.items.map((s) => publicItem(data.itemsBySlug[s])).filter(Boolean) },
    healed: user.stats.hp - hpBefore,
    unlocked: { next: next ? { slug: next.slug, kind: next.kind, title: next.title } : null, worlds: newWorlds },
    achievements,
  };
}

function submit(user, data, slug, submission) {
  const stage = getStageOr404(data, slug);
  const a = requireActive(user, stage);
  const now = new Date();
  const elapsed = rules.elapsedSec(a, now);

  if (isExpired(a, now)) {
    finishAttempt(user);
    user.counters.challengesFailed += 1;
    return { status: 'timeout', message: 'Time is up. The challenge slipped away — try again.' };
  }

  const result = grade(stage, submission);

  if (stage.kind === 'stage') {
    if (!result.allPassed) {
      user.counters.challengesFailed += 1;
      return { status: 'failed', grade: result, attempt: publicAttempt(a, stage) };
    }
    return { status: 'cleared', grade: result, ...complete(user, data, stage, a, result, elapsed) };
  }

  // Boss strike
  rules.regenHp(user);
  a.strikes += 1;
  let damageDealt = 0;
  let damageTaken = 0;
  let revived = false;
  if (result.passedCount > a.bestPassed) {
    const hpPerReq = a.bossMaxHp / Math.max(1, result.total);
    const newHp = result.allPassed ? 0 : Math.max(1, Math.round(a.bossMaxHp - hpPerReq * result.passedCount));
    damageDealt = a.bossHp - newHp;
    a.bossHp = newHp;
    a.bestPassed = result.passedCount;
  } else {
    const lo = rules.loadout(user, data.itemsBySlug);
    damageTaken = Math.max(1, Math.round(stage.boss.attack * (1 - lo.damageReduction)));
    user.stats.hp = Math.max(0, user.stats.hp - damageTaken);
    user.stats.hpUpdatedAt = now;
    a.damageTaken += damageTaken;
    if (user.stats.hp === 0) {
      const feather = user.inventory.find((i) => i.item === 'phoenix-feather' && i.qty > 0);
      if (feather) {
        feather.qty -= 1;
        user.inventory = user.inventory.filter((i) => i.qty > 0);
        user.stats.hp = Math.round(user.stats.maxHp / 2);
        revived = true;
      }
    }
  }

  const taunts = stage.boss.taunts || [];
  const line = damageTaken ? taunts[(a.strikes - 1) % Math.max(1, taunts.length)] : null;

  if (user.stats.hp === 0) {
    finishAttempt(user);
    user.counters.challengesFailed += 1;
    return { status: 'defeat', grade: result, damageTaken, line: stage.boss.victoryLine, playerHp: 0 };
  }
  if (result.allPassed) {
    return { status: 'victory', grade: result, damageDealt, line: stage.boss.defeatLine, ...complete(user, data, stage, a, result, elapsed), playerHp: user.stats.hp };
  }
  return {
    status: 'strike',
    grade: result,
    damageDealt,
    damageTaken,
    revived,
    line,
    playerHp: user.stats.hp,
    attempt: publicAttempt(a, stage),
  };
}

function abandon(user, data, slug) {
  const stage = getStageOr404(data, slug);
  const a = requireActive(user, stage);
  if (stage.kind === 'boss' && a.strikes > 0) user.counters.challengesFailed += 1;
  finishAttempt(user);
  return { status: 'abandoned' };
}

module.exports = { publicStage, publicAttempt, start, hint, check, submit, abandon, summarize };
