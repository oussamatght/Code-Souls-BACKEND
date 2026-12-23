/** Content management — admin role only. Changes invalidate the content cache immediately. */
const express = require('express');
const { z } = require('zod');
const World = require('../models/World');
const Stage = require('../models/Stage');
const StoreItem = require('../models/StoreItem');
const { User } = require('../models/User');
const validate = require('../middleware/validate');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { invalidate } = require('../services/data');
const { notFound } = require('../utils/httpError');

const router = express.Router();
router.use(requireAuth, requireAdmin);

const slugParam = z.object({ slug: z.string().regex(/^[a-z0-9-]{1,80}$/) });
const docBody = z.object({ slug: z.string().regex(/^[a-z0-9-]{1,80}$/) }).passthrough();

function crud(path, Model) {
  router.get(`/${path}`, async (req, res) => {
    res.json(await Model.find().sort({ order: 1, slug: 1 }).lean());
  });
  router.get(`/${path}/:slug`, validate({ params: slugParam }), async (req, res) => {
    const doc = await Model.findOne({ slug: req.params.slug }).lean();
    if (!doc) throw notFound();
    res.json(doc);
  });
  router.post(`/${path}`, validate({ body: docBody }), async (req, res) => {
    const doc = await Model.create(req.body);
    invalidate();
    res.status(201).json(doc);
  });
  router.put(`/${path}/:slug`, validate({ params: slugParam, body: z.object({}).passthrough() }), async (req, res) => {
    const doc = await Model.findOneAndUpdate({ slug: req.params.slug }, { $set: { ...req.body, slug: req.params.slug } }, { new: true, runValidators: true });
    if (!doc) throw notFound();
    invalidate();
    res.json(doc);
  });
  router.delete(`/${path}/:slug`, validate({ params: slugParam }), async (req, res) => {
    const doc = await Model.findOneAndDelete({ slug: req.params.slug });
    if (!doc) throw notFound();
    invalidate();
    res.json({ message: `${path} ${req.params.slug} deleted` });
  });
}

crud('worlds', World);
crud('stages', Stage);
crud('items', StoreItem);

router.get('/stats', async (req, res) => {
  const [players, admins] = await Promise.all([User.countDocuments(), User.countDocuments({ role: 'admin' })]);
  res.json({ players, admins, worlds: await World.countDocuments(), stages: await Stage.countDocuments(), items: await StoreItem.countDocuments() });
});

module.exports = router;
