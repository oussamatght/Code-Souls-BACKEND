/** Player summary statistics + achievement and quest evaluation. */
const content = require('../content');
const rules = require('./rules');

function ensureDaily(user, now = new Date()) {
  const today = rules.todayStr(now);
  const d = user.quests.daily;
  if (d.date !== today) {
    user.quests.daily = { date: today, stagesCleared: 0, starsEarned: 0, bossesDefeated: 0, perfectClears: 0, noHintClears: 0, itemsUsed: 0 };
  }
  return user.quests.daily;
}

function summarize(user, data) {
  const pmap = rules.progressMap(user);
  const cleared = user.progress.filter((p) => p.clears > 0);
  const clearedByTag = {};
  const totalByTag = {};
  for (const s of data.stages) {
    for (const tag of s.tags || []) {
      totalByTag[tag] = (totalByTag[tag] || 0) + 1;
      if (rules.isCleared(pmap, s.slug)) clearedByTag[tag] = (clearedByTag[tag] || 0) + 1;
    }
  }
  const worldCleared = {};
  const worldStats = {};
  for (const w of data.worlds) {
    const list = data.stagesByWorld[w.slug] || [];
    const done = list.filter((s) => rules.isCleared(pmap, s.slug));
    const finalBoss = list.find((s) => s.isFinalBoss);
    worldCleared[w.slug] = Boolean(finalBoss && rules.isCleared(pmap, finalBoss.slug));
    worldStats[w.slug] = {
      cleared: done.length,
      total: list.length,
      stars: list.reduce((n, s) => n + ((pmap[s.slug] && pmap[s.slug].stars) || 0), 0),
      maxStars: list.length * 3,
    };
  }
  const lastWorld = data.worlds[data.worlds.length - 1];
  const daily = ensureDaily(user);
  const equippedItem = (slot) => user.equipped && user.equipped[slot];

  return {
    stagesCleared: cleared.filter((p) => p.kind === 'stage').length,
    bossesDefeated: cleared.filter((p) => p.kind === 'boss').length,
    totalStars: user.progress.reduce((n, p) => n + (p.stars || 0), 0),
    maxStars: data.stages.length * 3,
    perfectNodes: user.progress.filter((p) => p.stars === 3).length,
    totalAttempts: user.progress.reduce((n, p) => n + (p.attempts || 0), 0),
    totalClears: user.progress.reduce((n, p) => n + (p.clears || 0), 0),
    worldsUnlocked: rules.unlockedWorlds(user, data).size,
    worldCleared,
    worldStats,
    finalWorldCleared: Boolean(lastWorld && worldCleared[lastWorld.slug]),
    clearedByTag,
    totalByTag,
    tagComplete: (tag) => (totalByTag[tag] || 0) > 0 && clearedByTag[tag] === totalByTag[tag],
    iq: user.stats.iq,
    itemsBought: user.counters.itemsBought,
    itemsUsed: user.counters.itemsUsed,
    distinctItems: new Set([...user.inventory.filter((i) => i.qty > 0).map((i) => i.item), ...Object.values(user.equipped?.toObject?.() || user.equipped || {}).filter(Boolean)]).size,
    cosmeticEquipped: Boolean(equippedItem('skin') || equippedItem('aura')),
    flawlessBosses: user.counters.flawlessBosses,
    hardClears: user.counters.hardClears,
    hintsUsed: user.counters.hintsUsed,
    challengesFailed: user.counters.challengesFailed,
    goldEarned: user.counters.goldEarned,
    dailyStreak: user.dailyReward.streak,
    daily,
  };
}

/** Grant a reward bundle ({gold, diamonds, items}) to the user. Returns what was granted. */
function grant(user, reward = {}) {
  const granted = { gold: reward.gold || 0, diamonds: reward.diamonds || 0, items: reward.items || [] };
  user.stats.gold += granted.gold;
  user.stats.diamonds += granted.diamonds;
  if (granted.gold) user.counters.goldEarned += granted.gold;
  for (const slug of granted.items) addItem(user, slug, 1);
  return granted;
}

function addItem(user, slug, qty = 1) {
  const entry = user.inventory.find((i) => i.item === slug);
  if (entry) entry.qty += qty;
  else user.inventory.push({ item: slug, qty });
}

/** Unlock any newly earned achievements and grant their rewards. */
function awardAchievements(user, data) {
  const unlocked = [];
  // Rewards can trigger further achievements, so repeat until nothing new unlocks.
  for (let pass = 0; pass < 5; pass += 1) {
    const s = summarize(user, data);
    const have = new Set(user.achievements.map((x) => x.key));
    const fresh = content.achievements.filter((a) => !have.has(a.key) && a.test(s));
    if (!fresh.length) break;
    for (const a of fresh) {
      user.achievements.push({ key: a.key, unlockedAt: new Date() });
      grant(user, a.reward);
      unlocked.push({ key: a.key, name: a.name, description: a.description, icon: a.icon, reward: a.reward });
    }
  }
  return unlocked;
}

function questList(user, data) {
  const s = summarize(user, data);
  const today = s.daily.date;
  const claimed = new Set(user.quests.claimed);
  const shape = (qdef, claimKey) => {
    const current = Math.min(qdef.target, qdef.progress(s));
    return {
      key: qdef.key,
      type: qdef.type,
      name: qdef.name,
      description: qdef.description,
      target: qdef.target,
      current,
      complete: current >= qdef.target,
      claimed: claimed.has(claimKey),
      reward: qdef.reward,
    };
  };
  return {
    date: today,
    main: content.quests.main.map((qd) => shape(qd, qd.key)),
    side: content.quests.side.map((qd) => shape(qd, qd.key)),
    daily: content.quests.dailyFor(today).map((qd) => shape(qd, `daily:${qd.key}:${today}`)),
  };
}

module.exports = { ensureDaily, summarize, grant, addItem, awardAchievements, questList };
