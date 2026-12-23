/** Loads game content from MongoDB, with a short cache invalidated on admin writes. */
const World = require('../models/World');
const Stage = require('../models/Stage');
const StoreItem = require('../models/StoreItem');

const TTL_MS = 30_000;
let cache = null;
let loadedAt = 0;

async function loadData({ fresh = false } = {}) {
  if (!fresh && cache && Date.now() - loadedAt < TTL_MS) return cache;
  const [worlds, stages, items] = await Promise.all([
    World.find().sort('order').lean(),
    Stage.find().sort({ world: 1, order: 1 }).lean(),
    StoreItem.find().lean(),
  ]);
  const stagesByWorld = {};
  for (const w of worlds) stagesByWorld[w.slug] = [];
  for (const s of stages) (stagesByWorld[s.world] ||= []).push(s);
  for (const list of Object.values(stagesByWorld)) list.sort((a, b) => a.order - b.order);
  const stagesBySlug = Object.fromEntries(stages.map((s) => [s.slug, s]));
  const itemsBySlug = Object.fromEntries(items.map((i) => [i.slug, i]));
  const worldsBySlug = Object.fromEntries(worlds.map((w) => [w.slug, w]));
  cache = { worlds, stages, items, stagesByWorld, stagesBySlug, itemsBySlug, worldsBySlug };
  loadedAt = Date.now();
  return cache;
}

function invalidate() {
  cache = null;
}

module.exports = { loadData, invalidate };
