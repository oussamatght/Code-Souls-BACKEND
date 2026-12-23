/** Store, inventory, daily reward and quest claims. All currency logic lives here, on the server. */
const content = require('../content');
const rules = require('./rules');
const { grant, addItem, awardAchievements, ensureDaily, questList } = require('./summary');
const { publicItem, dailyRewardStatus } = require('./player');
const { badRequest, notFound, conflict, forbidden } = require('../utils/httpError');

const MAX_QTY = 20;

function availability(item, user, data) {
  const unlocked = rules.unlockedWorlds(user, data);
  const worldNeeded = (item.requires && item.requires.world) || 1;
  const worldOk = data.worlds.some((w) => w.order === worldNeeded && unlocked.has(w.slug));
  const iqOk = user.stats.iq >= ((item.requires && item.requires.minIq) || 0);
  if (!worldOk) {
    const w = data.worlds.find((x) => x.order === worldNeeded);
    return { available: false, reason: `Unlocks when you reach ${w ? w.name : `world ${worldNeeded}`}` };
  }
  if (!iqOk) return { available: false, reason: `Requires ${item.requires.minIq} IQ` };
  return { available: true, reason: null };
}

function catalog(user, data) {
  const owned = new Map(user.inventory.map((i) => [i.item, i.qty]));
  const equippedSlugs = new Set(Object.values(user.equipped?.toObject?.() || user.equipped || {}).filter(Boolean));
  return data.items
    .filter((i) => i.purchasable !== false)
    .map((i) => {
      const av = availability(i, user, data);
      return {
        ...publicItem(i),
        owned: owned.get(i.slug) || 0,
        equipped: equippedSlugs.has(i.slug),
        available: av.available,
        lockedReason: av.reason,
        affordable: user.stats[i.currency] >= i.price,
      };
    })
    .sort((a, b) => ['consumable', 'booster', 'equipment', 'cosmetic'].indexOf(a.category) - ['consumable', 'booster', 'equipment', 'cosmetic'].indexOf(b.category) || a.price - b.price);
}

function buy(user, data, slug, qty = 1) {
  const item = data.itemsBySlug[slug];
  if (!item || item.purchasable === false) throw notFound('Item not found in the store');
  const av = availability(item, user, data);
  if (!av.available) throw forbidden(av.reason);
  const owned = user.inventory.find((i) => i.item === slug);
  if (!item.stackable) {
    if (qty !== 1) throw badRequest('This item can only be bought once');
    if (owned && owned.qty > 0) throw conflict('You already own this item');
  } else if ((owned ? owned.qty : 0) + qty > MAX_QTY) {
    throw badRequest(`You can carry at most ${MAX_QTY} of this item`);
  }
  const cost = item.price * qty;
  if (user.stats[item.currency] < cost) throw badRequest(`Not enough ${item.currency}: you need ${cost}, you have ${user.stats[item.currency]}`);
  user.stats[item.currency] -= cost;
  addItem(user, slug, qty);
  user.counters.itemsBought += qty;
  const achievements = awardAchievements(user, data);
  return { item: publicItem(item), qty, spent: { [item.currency]: cost }, achievements };
}

function removeOne(user, slug) {
  const entry = user.inventory.find((i) => i.item === slug);
  entry.qty -= 1;
  user.inventory = user.inventory.filter((i) => i.qty > 0);
}

function useItem(user, data, slug) {
  const entry = user.inventory.find((i) => i.item === slug && i.qty > 0);
  if (!entry) throw badRequest('You do not have this item');
  const item = data.itemsBySlug[slug];
  if (!item || !['consumable', 'booster'].includes(item.category)) throw badRequest('This item cannot be used — equip it instead');
  const eff = item.effect || {};
  rules.regenHp(user);
  let message;
  switch (eff.type) {
    case 'heal': {
      if (user.stats.hp >= user.stats.maxHp) throw badRequest('Your HP is already full');
      const before = user.stats.hp;
      user.stats.hp = Math.min(user.stats.maxHp, user.stats.hp + eff.amount);
      user.stats.hpUpdatedAt = new Date();
      message = `Restored ${user.stats.hp - before} HP`;
      break;
    }
    case 'time': {
      const a = user.activeAttempt;
      if (!a || !a.stage) throw badRequest('Use a Time Crystal during a challenge');
      a.timeBonusSec += eff.seconds;
      message = `+${eff.seconds}s added to the clock`;
      break;
    }
    case 'hint':
      user.stats.hintTokens += eff.amount;
      message = `+${eff.amount} hint token${eff.amount > 1 ? 's' : ''}`;
      break;
    case 'buff': {
      const existing = user.buffs.find((b) => b.buff === eff.buff && b.value === eff.value);
      if (existing) existing.charges += eff.charges;
      else user.buffs.push({ buff: eff.buff, value: eff.value, charges: eff.charges, source: slug });
      message = `${item.name} active for ${eff.charges} clears`;
      break;
    }
    case 'revive':
      throw badRequest('The Phoenix Feather triggers automatically when a boss would defeat you');
    default:
      throw badRequest('This item has no usable effect');
  }
  removeOne(user, slug);
  user.counters.itemsUsed += 1;
  ensureDaily(user).itemsUsed += 1;
  const achievements = awardAchievements(user, data);
  return { message, item: publicItem(item), achievements };
}

function equip(user, data, slug) {
  const entry = user.inventory.find((i) => i.item === slug && i.qty > 0);
  if (!entry) throw badRequest('You do not own this item');
  const item = data.itemsBySlug[slug];
  if (!item || !item.slot) throw badRequest('This item cannot be equipped');
  if (user.activeAttempt && user.activeAttempt.stage && ['armor', 'accessory', 'weapon'].includes(item.slot)) {
    throw badRequest('You cannot change equipment in the middle of a challenge');
  }
  user.equipped[item.slot] = slug;
  const achievements = awardAchievements(user, data);
  return { slot: item.slot, item: publicItem(item), achievements };
}

function unequip(user, slot) {
  if (!['armor', 'weapon', 'accessory', 'skin', 'aura', 'victory'].includes(slot)) throw badRequest('Unknown slot');
  if (user.activeAttempt && user.activeAttempt.stage && ['armor', 'accessory', 'weapon'].includes(slot)) {
    throw badRequest('You cannot change equipment in the middle of a challenge');
  }
  user.equipped[slot] = null;
  return { slot };
}

function claimDailyReward(user, data, now = new Date()) {
  const status = dailyRewardStatus(user, now);
  if (status.claimedToday) throw conflict('Daily reward already claimed — come back tomorrow');
  user.dailyReward.streak = status.nextStreak;
  user.dailyReward.lastClaimDate = rules.todayStr(now);
  const granted = grant(user, status.nextReward);
  const achievements = awardAchievements(user, data);
  return { streak: user.dailyReward.streak, reward: { ...granted, items: granted.items.map((s) => publicItem(data.itemsBySlug[s])).filter(Boolean) }, achievements };
}

function claimQuest(user, data, key) {
  const list = questList(user, data);
  const all = [...list.main, ...list.side, ...list.daily];
  const quest = all.find((x) => x.key === key);
  if (!quest) throw notFound('Quest not found (daily quests expire at midnight UTC)');
  if (!quest.complete) throw badRequest('Quest not complete yet');
  if (quest.claimed) throw conflict('Reward already claimed');
  const claimKey = quest.type === 'daily' ? `daily:${quest.key}:${list.date}` : quest.key;
  user.quests.claimed.push(claimKey);
  // Keep the claimed list small: drop daily keys older than today.
  user.quests.claimed = user.quests.claimed.filter((k) => !k.startsWith('daily:') || k.endsWith(list.date));
  const granted = grant(user, quest.reward);
  const achievements = awardAchievements(user, data);
  return { quest: quest.key, reward: { ...granted, items: granted.items.map((s) => publicItem(data.itemsBySlug[s])).filter(Boolean) }, achievements };
}

module.exports = { catalog, buy, useItem, equip, unequip, claimDailyReward, claimQuest, availability, content };
