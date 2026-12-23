/**
 * Achievements are evaluated on the server after every gameplay action.
 * `test(s)` receives the player summary built by services/summary.js.
 */
module.exports = [
  { key: 'first-steps', name: 'First Steps', icon: 'footprints', description: 'Clear your first stage.', reward: { gold: 25 }, test: (s) => s.stagesCleared >= 1 },
  { key: 'perfect-challenge', name: 'Perfect Challenge', icon: 'star', description: 'Earn 3 stars on a challenge.', reward: { gold: 30 }, test: (s) => s.perfectNodes >= 1 },
  { key: 'boss-slayer', name: 'Boss Slayer', icon: 'skull', description: 'Defeat your first boss.', reward: { gold: 50 }, test: (s) => s.bossesDefeated >= 1 },
  { key: 'html-apprentice', name: 'HTML Apprentice', icon: 'code', description: 'Clear 4 HTML challenges.', reward: { diamonds: 1 }, test: (s) => (s.clearedByTag.html || 0) >= 4 },
  { key: 'css-master', name: 'CSS Master', icon: 'palette', description: 'Clear every CSS challenge in the game.', reward: { diamonds: 3 }, test: (s) => s.tagComplete('css') },
  { key: 'javascript-warrior', name: 'JavaScript Warrior', icon: 'swords', description: 'Clear 6 JavaScript challenges.', reward: { diamonds: 3 }, test: (s) => (s.clearedByTag.js || 0) >= 6 },
  { key: 'react-ranger', name: 'React Ranger', icon: 'atom', description: 'Clear every React challenge.', reward: { diamonds: 3 }, test: (s) => s.tagComplete('react') },
  { key: 'type-guardian', name: 'Type Guardian', icon: 'shield-check', description: 'Clear every TypeScript challenge.', reward: { diamonds: 3 }, test: (s) => s.tagComplete('ts') },
  { key: 'boss-hunter', name: 'Boss Hunter', icon: 'crosshair', description: 'Defeat 6 bosses.', reward: { diamonds: 5 }, test: (s) => s.bossesDefeated >= 6 },
  { key: 'flawless', name: 'Untouchable', icon: 'sparkle', description: 'Defeat a boss without taking any damage.', reward: { diamonds: 2 }, test: (s) => s.flawlessBosses >= 1 },
  { key: 'star-collector', name: 'Star Collector', icon: 'stars', description: 'Collect 60 stars.', reward: { diamonds: 5 }, test: (s) => s.totalStars >= 60 },
  { key: 'perfectionist', name: 'Perfectionist', icon: 'medal', description: 'Earn 3 stars on 15 challenges.', reward: { diamonds: 5 }, test: (s) => s.perfectNodes >= 15 },
  { key: 'world-explorer', name: 'World Explorer', icon: 'globe', description: 'Unlock all four worlds.', reward: { diamonds: 5 }, test: (s) => s.worldsUnlocked >= 4 },
  { key: 'big-spender', name: 'Big Spender', icon: 'shopping-bag', description: 'Buy 5 items from the store.', reward: { gold: 100 }, test: (s) => s.itemsBought >= 5 },
  { key: 'fashionista', name: 'Fashionista', icon: 'shirt', description: 'Equip a skin or an aura.', reward: { gold: 50 }, test: (s) => s.cosmeticEquipped },
  { key: 'big-brain', name: 'Big Brain', icon: 'brain', description: 'Reach 120 IQ.', reward: { diamonds: 3 }, test: (s) => s.iq >= 120 },
  { key: 'genius', name: 'Genius', icon: 'lightbulb', description: 'Reach the maximum IQ of 160.', reward: { diamonds: 10 }, test: (s) => s.iq >= 160 },
  { key: 'hardcore', name: 'Hardcore', icon: 'flame', description: 'Clear 5 challenges on Hard difficulty.', reward: { diamonds: 3 }, test: (s) => s.hardClears >= 5 },
  { key: 'devoted', name: 'Devoted', icon: 'calendar-check', description: 'Reach a 7-day daily reward streak.', reward: { diamonds: 5 }, test: (s) => s.dailyStreak >= 7 },
  { key: 'code-soul', name: 'Code Soul', icon: 'crown', description: 'Defeat the Null Sovereign and restore the Web.', reward: { diamonds: 25 }, test: (s) => s.finalWorldCleared },
];
