const worlds = require('./worlds');
const items = require('./items');
const achievements = require('./achievements');
const quests = require('./quests');

const stages = [
  ...require('./stages/world1'),
  ...require('./stages/world2'),
  ...require('./stages/world3'),
  ...require('./stages/world4'),
];

/** Daily login rewards, indexed by streak day (1-7, then repeats). */
const dailyRewards = [
  { day: 1, gold: 50 },
  { day: 2, gold: 75 },
  { day: 3, gold: 75, items: ['health-potion'] },
  { day: 4, gold: 100 },
  { day: 5, gold: 100, items: ['hint-scroll'] },
  { day: 6, gold: 150 },
  { day: 7, gold: 150, diamonds: 5, items: ['phoenix-feather'] },
];

module.exports = { worlds, items, stages, achievements, quests, dailyRewards };
