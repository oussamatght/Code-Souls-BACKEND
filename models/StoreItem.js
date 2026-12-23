const mongoose = require('mongoose');

const storeItemSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    icon: { type: String, default: 'package' }, // lucide icon key used by the frontend
    category: { type: String, enum: ['consumable', 'booster', 'equipment', 'cosmetic'], required: true },
    rarity: { type: String, enum: ['common', 'rare', 'epic', 'legendary'], default: 'common' },
    price: { type: Number, default: 0, min: 0 },
    currency: { type: String, enum: ['gold', 'diamonds'], default: 'gold' },
    purchasable: { type: Boolean, default: true }, // false = only obtainable as loot
    stackable: { type: Boolean, default: false },
    // Where the item can be equipped (equipment & cosmetics)
    slot: { type: String, enum: ['armor', 'weapon', 'accessory', 'skin', 'aura', 'victory', null], default: null },
    /**
     * effect.type:
     *  heal {amount} | time {seconds} | hint {amount} | revive
     *  buff {buff: 'gold_mult'|'iq_mult', value, charges}
     *  stats {damageReduction, timeBonusSec, freeHints, goldBonusPct}   (equipment)
     *  look  {value}                                                     (cosmetics: css token)
     */
    effect: { type: mongoose.Schema.Types.Mixed, default: {} },
    requires: {
      world: { type: Number, default: 1 }, // world order that must be unlocked
      minIq: { type: Number, default: 0 },
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model('StoreItem', storeItemSchema);
