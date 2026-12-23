const content = require('../content');
const rules = require('./rules');
const { summarize } = require('./summary');

function publicItem(item) {
  if (!item) return null;
  return {
    slug: item.slug,
    name: item.name,
    description: item.description,
    icon: item.icon,
    category: item.category,
    rarity: item.rarity,
    price: item.price,
    currency: item.currency,
    slot: item.slot || null,
    effect: item.effect || {},
    purchasable: item.purchasable !== false,
    stackable: Boolean(item.stackable),
    requires: item.requires || { world: 1, minIq: 0 },
  };
}

function dailyRewardStatus(user, now = new Date()) {
  const today = rules.todayStr(now);
  const claimedToday = user.dailyReward.lastClaimDate === today;
  const continuing = user.dailyReward.lastClaimDate === rules.yesterdayStr(now);
  const nextStreak = claimedToday ? user.dailyReward.streak : continuing ? user.dailyReward.streak + 1 : 1;
  const next = content.dailyRewards[(nextStreak - 1) % content.dailyRewards.length];
  return { streak: user.dailyReward.streak, claimedToday, nextStreak, nextReward: next, calendar: content.dailyRewards };
}

function publicProfile(user, data) {
  rules.regenHp(user);
  const s = summarize(user, data);
  const unlocked = rules.unlockedWorlds(user, data);
  const have = new Map(user.achievements.map((a) => [a.key, a.unlockedAt]));
  const equipped = {};
  for (const slot of ['armor', 'weapon', 'accessory', 'skin', 'aura', 'victory']) {
    equipped[slot] = publicItem(data.itemsBySlug[user.equipped && user.equipped[slot]]);
  }
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    stats: {
      hp: user.stats.hp,
      maxHp: user.stats.maxHp,
      iq: user.stats.iq,
      iqMin: rules.IQ_MIN,
      iqMax: rules.IQ_MAX,
      gold: user.stats.gold,
      diamonds: user.stats.diamonds,
      hintTokens: user.stats.hintTokens,
      level: rules.playerLevel(user.stats.iq),
      hpRegenSec: rules.HP_REGEN_SECONDS,
    },
    loadout: rules.loadout(user, data.itemsBySlug),
    equipped,
    buffs: user.buffs.map((b) => ({ buff: b.buff, value: b.value, charges: b.charges, source: b.source })),
    inventory: user.inventory
      .filter((i) => i.qty > 0 && data.itemsBySlug[i.item])
      .map((i) => ({ ...publicItem(data.itemsBySlug[i.item]), qty: i.qty, equipped: Object.values(user.equipped || {}).includes(i.item) })),
    unlockedWorlds: [...unlocked],
    summary: {
      stagesCleared: s.stagesCleared,
      bossesDefeated: s.bossesDefeated,
      totalStars: s.totalStars,
      maxStars: s.maxStars,
      perfectNodes: s.perfectNodes,
      totalAttempts: s.totalAttempts,
      totalClears: s.totalClears,
      worldsUnlocked: s.worldsUnlocked,
      worldStats: s.worldStats,
      clearedByTag: s.clearedByTag,
      totalByTag: s.totalByTag,
      hintsUsed: s.hintsUsed,
      challengesFailed: s.challengesFailed,
      itemsBought: s.itemsBought,
      itemsUsed: s.itemsUsed,
      flawlessBosses: s.flawlessBosses,
      goldEarned: s.goldEarned,
      successRate: s.totalAttempts ? Math.round((s.totalClears / s.totalAttempts) * 100) : 0,
    },
    achievements: content.achievements.map((a) => ({
      key: a.key,
      name: a.name,
      description: a.description,
      icon: a.icon,
      reward: a.reward,
      unlocked: have.has(a.key),
      unlockedAt: have.get(a.key) || null,
    })),
    settings: user.settings,
    flags: user.flags,
    dailyReward: dailyRewardStatus(user),
    playtimeSec: user.playtimeSec,
    activeAttempt: user.activeAttempt && user.activeAttempt.stage ? { stage: user.activeAttempt.stage, kind: user.activeAttempt.kind } : null,
  };
}

module.exports = { publicItem, publicProfile, dailyRewardStatus };
