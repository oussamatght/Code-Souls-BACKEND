const mongoose = require('mongoose');

const { Schema } = mongoose;

/**
 * A "node" on a world map. kind = 'stage' (lesson + challenge) or 'boss'.
 * Nodes are unlocked strictly in `order` within their world.
 */
const testSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    // element | attribute | text | css | media | source | js
    type: { type: String, required: true },
    selector: String,
    min: Number,
    max: Number,
    attr: String,
    property: String,
    state: String, // css pseudo-state: hover | focus
    pattern: String, // regex source (case-insensitive)
    negate: Boolean,
    file: String, // html | css | js (source checks)
    code: String, // js tests: async function body, runs ONLY in the browser sandbox
  },
  { _id: false },
);

const quizSchema = new Schema(
  {
    question: { type: String, required: true },
    options: { type: [String], required: true },
    answer: { type: Number, required: true }, // never sent to the client
    explanation: String,
  },
  { _id: false },
);

const stageSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    world: { type: String, required: true, index: true }, // world slug
    order: { type: Number, required: true },
    kind: { type: String, enum: ['stage', 'boss'], default: 'stage' },
    isFinalBoss: { type: Boolean, default: false },
    title: { type: String, required: true },
    description: String,
    objectives: [String],
    tags: [String], // internet | html | css | js | react | ts | ...
    difficulty: { type: Number, min: 1, max: 5, default: 1 },
    lesson: {
      sections: [{ heading: String, body: String, code: String, _id: false }],
      keyPoints: [String],
    },
    challenge: {
      type: { type: String, enum: ['quiz', 'code'], required: true },
      runtime: { type: String, enum: ['web', 'ts', 'react'], default: 'web' },
      editors: [String], // which files the player edits: html, css, js
      instructions: String,
      starter: { html: String, css: String, js: String },
      tests: [testSchema],
      quiz: [quizSchema],
      passRatio: { type: Number, default: 0.7 }, // quizzes
      hints: [String],
      parTimeSec: { type: Number, default: 300 },
      timeLimitSec: { type: Number, default: 900 },
    },
    rewards: {
      gold: { type: Number, default: 20 },
      iq: { type: Number, default: 1 },
      diamonds: { type: Number, default: 0 },
      items: [String], // item slugs granted on first clear (boss loot)
    },
    boss: {
      name: String,
      title: String,
      personality: String,
      sprite: String, // glyph used for the arena portrait
      color: String,
      hp: Number,
      attack: Number, // HP the player loses per failed strike
      intro: [String],
      taunts: [String],
      defeatLine: String,
      victoryLine: String,
    },
  },
  { timestamps: true },
);

stageSchema.index({ world: 1, order: 1 }, { unique: true });

module.exports = mongoose.model('Stage', stageSchema);
