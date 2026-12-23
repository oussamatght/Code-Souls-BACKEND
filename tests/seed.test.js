const { startDb, stopDb, content } = require('./helpers');
const { seed } = require('../scripts/seed');
const World = require('../models/World');
const Stage = require('../models/Stage');
const StoreItem = require('../models/StoreItem');

let server;
beforeAll(async () => {
  server = await startDb(); // seeds once
});
afterAll(() => stopDb(server));

test('seed is idempotent — rerunning never creates duplicates', async () => {
  await seed();
  await seed();
  expect(await World.countDocuments()).toBe(content.worlds.length);
  expect(await Stage.countDocuments()).toBe(content.stages.length);
  expect(await StoreItem.countDocuments()).toBe(content.items.length);
});

test('prune removes content that no longer exists', async () => {
  await StoreItem.create({ slug: 'obsolete-item', name: 'Old', description: 'x', category: 'consumable' });
  await seed({ prune: true });
  expect(await StoreItem.exists({ slug: 'obsolete-item' })).toBeNull();
});
