const mongoose = require('mongoose');

const { Schema } = mongoose;

const progressSchema = new Schema(
  {
    stage: { type: String, required: true }, // stage slug
    world: { type: String, required: true },
    kind: { type: String, enum: ['stage', 'boss'], required: true },
    stars: { type: Number, min: 0, max: 3, default: 0 },
    bestTimeSec: Number,
    attempts: { type: Number, default: 0 },
    clears: { type: Number, default: 0 },
    firstClearedAt: Date,
  },
  { _id: false },
);

const attemptSchema = new Schema(
  {
    stage: String,
    kind: String,
    startedAt: Date,
    timeLimitSec: Number,
    timeBonusSec: { type: Number, default: 0 },
    hintsUsed: { type: Number, default: 0 }, // hints that cost a star
    hintsRevealed: { type: Number, default: 0 },
    freeHintsLeft: { type: Number, default: 0 },
    bossHp: Number,
    bossMaxHp: Number,
    damageTaken: { type: Number, default: 0 },
    bestPassed: { type: Number, default: 0 },
    strikes: { type: Number, default: 0 },
  },
  { _id: false },
);

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 40 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['player', 'admin'], default: 'player' },

    stats: {
      hp: { type: Number, default: 100 },
      maxHp: { type: Number, default: 100 },
      hpUpdatedAt: { type: Date, default: Date.now },
      iq: { type: Number, default: 85, min: 85, max: 160 },
      gold: { type: Number, default: 100, min: 0 },
      diamonds: { type: Number, default: 5, min: 0 },
      hintTokens: { type: Number, default: 1, min: 0 },
    },

    progress: { type: [progressSchema], default: [] },
    activeAttempt: { type: attemptSchema, default: null },

    inventory: { type: [{ item: String, qty: Number, _id: false }], default: [] },
    equipped: {
      armor: { type: String, default: null },
      weapon: { type: String, default: null },
      accessory: { type: String, default: null },
      skin: { type: String, default: null },
      aura: { type: String, default: null },
      victory: { type: String, default: null },
    },
    buffs: { type: [{ buff: String, value: Number, charges: Number, source: String, _id: false }], default: [] },

    achievements: { type: [{ key: String, unlockedAt: Date, _id: false }], default: [] },
    counters: {
      challengesFailed: { type: Number, default: 0 },
      hintsUsed: { type: Number, default: 0 },
      itemsBought: { type: Number, default: 0 },
      itemsUsed: { type: Number, default: 0 },
      flawlessBosses: { type: Number, default: 0 },
      hardClears: { type: Number, default: 0 },
      goldEarned: { type: Number, default: 0 },
    },
    quests: {
      claimed: { type: [String], default: [] }, // permanent quest keys, or "daily:<key>:<date>"
      daily: {
        date: { type: String, default: null }, // YYYY-MM-DD (UTC)
        stagesCleared: { type: Number, default: 0 },
        starsEarned: { type: Number, default: 0 },
        bossesDefeated: { type: Number, default: 0 },
        perfectClears: { type: Number, default: 0 },
        noHintClears: { type: Number, default: 0 },
        itemsUsed: { type: Number, default: 0 },
      },
    },
    dailyReward: {
      lastClaimDate: { type: String, default: null },
      streak: { type: Number, default: 0 },
    },
    settings: {
      sfx: { type: Boolean, default: true },
      volume: { type: Number, default: 60, min: 0, max: 100 },
      reducedMotion: { type: Boolean, default: false },
      editorFontSize: { type: Number, default: 14, min: 11, max: 22 },
      difficulty: { type: String, enum: ['easy', 'normal', 'hard'], default: 'normal' },
    },
    flags: {
      introSeen: { type: Boolean, default: false },
      worldIntrosSeen: { type: [String], default: [] },
    },
    playtimeSec: { type: Number, default: 0 },
    lastActiveAt: { type: Date, default: Date.now },
  },
  // optimisticConcurrency: two concurrent saves of the same player (double submit, double purchase)
  // make the second one fail with a VersionError instead of silently granting rewards twice.
  { timestamps: true, optimisticConcurrency: true },
);

const User = mongoose.model('User', userSchema);

module.exports = { User };
