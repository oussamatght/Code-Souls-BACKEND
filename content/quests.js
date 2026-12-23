/**
 * Quests: `progress(s)` returns the current value (compared with `target`).
 * Main/side quests are claimable once. Daily quests reset every UTC day; 3 are offered per day,
 * chosen deterministically from the pool by the day number.
 */
const finalBossOf = (world) => (s) => (s.worldCleared[world] ? 1 : 0);

const main = [
  { key: 'main-inferno', type: 'main', name: 'Through the Fire', description: 'Defeat the Inferno Lord and open the Gate.', target: 1, progress: finalBossOf('inferno-gate'), reward: { gold: 150, items: ['health-potion'] } },
  { key: 'main-abyss', type: 'main', name: 'Raise the Drowned City', description: 'Defeat the Abyssal Kraken.', target: 1, progress: finalBossOf('abyssal-depths'), reward: { gold: 250, diamonds: 3 } },
  { key: 'main-sands', type: 'main', name: 'Wake the Sands', description: 'Defeat the Sun Pharaoh.', target: 1, progress: finalBossOf('scorched-sands'), reward: { gold: 350, diamonds: 5 } },
  { key: 'main-eden', type: 'main', name: 'Return of the Code Soul', description: 'Defeat the Null Sovereign and restore the Web.', target: 1, progress: finalBossOf('eden-protocol'), reward: { gold: 1000, diamonds: 20 } },
];

const side = [
  { key: 'side-scholar', type: 'side', name: 'Wandering Scholar', description: 'Clear 10 stages.', target: 10, progress: (s) => s.stagesCleared, reward: { gold: 150 } },
  { key: 'side-stars', type: 'side', name: 'Stargazer', description: 'Collect 30 stars.', target: 30, progress: (s) => s.totalStars, reward: { diamonds: 3 } },
  { key: 'side-perfect', type: 'side', name: 'Flawless Five', description: 'Earn 3 stars on 5 challenges.', target: 5, progress: (s) => s.perfectNodes, reward: { items: ['time-crystal', 'hint-scroll'] } },
  { key: 'side-collector', type: 'side', name: 'Collector', description: 'Own 6 different items.', target: 6, progress: (s) => s.distinctItems, reward: { diamonds: 2 } },
  { key: 'side-untouchable', type: 'side', name: 'Untouchable', description: 'Defeat a boss without taking damage.', target: 1, progress: (s) => s.flawlessBosses, reward: { items: ['greater-health-potion'] } },
];

const dailyPool = [
  { key: 'clear-2', type: 'daily', name: 'Daily Training', description: 'Clear 2 challenges today.', target: 2, progress: (s) => s.daily.stagesCleared + s.daily.bossesDefeated, reward: { gold: 60 } },
  { key: 'stars-5', type: 'daily', name: 'Starfall', description: 'Earn 5 stars today.', target: 5, progress: (s) => s.daily.starsEarned, reward: { gold: 80 } },
  { key: 'perfect-1', type: 'daily', name: 'Perfect Form', description: 'Earn 3 stars on a challenge today.', target: 1, progress: (s) => s.daily.perfectClears, reward: { diamonds: 1 } },
  { key: 'boss-1', type: 'daily', name: 'Hunt', description: 'Defeat a boss today (replays count).', target: 1, progress: (s) => s.daily.bossesDefeated, reward: { diamonds: 2 } },
  { key: 'nohint-1', type: 'daily', name: 'Pure Mind', description: 'Clear a challenge without any hints today.', target: 1, progress: (s) => s.daily.noHintClears, reward: { gold: 50, items: ['hint-scroll'] } },
  { key: 'item-1', type: 'daily', name: 'Quartermaster', description: 'Use an item today.', target: 1, progress: (s) => s.daily.itemsUsed, reward: { gold: 40 } },
];

function dailyFor(dateStr) {
  const day = Math.floor(Date.parse(`${dateStr}T00:00:00Z`) / 86_400_000);
  const n = dailyPool.length;
  return [dailyPool[day % n], dailyPool[(day + 2) % n], dailyPool[(day + 4) % n]];
}

module.exports = { main, side, dailyPool, dailyFor };
