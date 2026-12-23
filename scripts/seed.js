/**
 * Idempotent seed: upserts every world, stage and item from /content by slug.
 * Safe to run any number of times. Pass --prune to delete DB content that no longer exists in /content.
 *
 *   npm run seed
 *   npm run seed -- --prune
 */
const World = require('../models/World');
const Stage = require('../models/Stage');
const StoreItem = require('../models/StoreItem');
const content = require('../content');
const logger = require('../utils/logger');

async function upsertAll(Model, docs) {
  if (!docs.length) return { upserted: 0, modified: 0 };
  const res = await Model.bulkWrite(
    docs.map((doc) => ({ updateOne: { filter: { slug: doc.slug }, update: { $set: doc }, upsert: true } })),
    { ordered: true },
  );
  return { upserted: res.upsertedCount, modified: res.modifiedCount };
}

async function prune(Model, docs) {
  const keep = docs.map((d) => d.slug);
  const res = await Model.deleteMany({ slug: { $nin: keep } });
  return res.deletedCount;
}

async function seed({ prune: doPrune = false } = {}) {
  // Stages have a unique (world, order) index: when content is reordered, clear stale positions first.
  if (doPrune) {
    await prune(Stage, content.stages);
    await prune(World, content.worlds);
    await prune(StoreItem, content.items);
  }
  const worlds = await upsertAll(World, content.worlds);
  const items = await upsertAll(StoreItem, content.items);
  const stages = await upsertAll(Stage, content.stages);
  await Promise.all([World.syncIndexes(), Stage.syncIndexes(), StoreItem.syncIndexes()]);
  return { worlds, items, stages };
}

module.exports = { seed };

if (require.main === module) {
  const { connectDB, disconnectDB } = require('../config/db');
  (async () => {
    await connectDB();
    const summary = await seed({ prune: process.argv.includes('--prune') });
    logger.info('Seed complete', summary);
    console.log('Seed complete:', JSON.stringify(summary));
    await disconnectDB();
  })().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
