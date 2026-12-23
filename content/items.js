/**
 * Every item does something:
 *  consumables/boosters → `effect` applied on use
 *  equipment            → passive `stats` while equipped (weapons are cosmetic, shown on the avatar)
 *  cosmetics            → `look` token rendered by the frontend avatar
 */
module.exports = [
  // ── Consumables ─────────────────────────────────────────────
  { slug: 'health-potion', name: 'Health Potion', icon: 'flask', category: 'consumable', rarity: 'common', price: 40, currency: 'gold', stackable: true,
    description: 'Restores 40 HP. Drink it before a boss fight.', effect: { type: 'heal', amount: 40 } },
  { slug: 'greater-health-potion', name: 'Greater Health Potion', icon: 'flask-round', category: 'consumable', rarity: 'rare', price: 100, currency: 'gold', stackable: true,
    description: 'Restores 100 HP — a full recovery.', effect: { type: 'heal', amount: 100 }, requires: { world: 2 } },
  { slug: 'time-crystal', name: 'Time Crystal', icon: 'hourglass', category: 'consumable', rarity: 'common', price: 60, currency: 'gold', stackable: true,
    description: 'Use during a stage or boss fight to add 90 seconds to the clock.', effect: { type: 'time', seconds: 90 } },
  { slug: 'hint-scroll', name: 'Hint Scroll', icon: 'scroll', category: 'consumable', rarity: 'common', price: 50, currency: 'gold', stackable: true,
    description: 'Adds 1 hint token. Hints paid with a token never cost you a star.', effect: { type: 'hint', amount: 1 } },
  { slug: 'phoenix-feather', name: 'Phoenix Feather', icon: 'feather', category: 'consumable', rarity: 'epic', price: 5, currency: 'diamonds', stackable: true,
    description: 'Challenge recovery: if a boss drops you to 0 HP, the feather burns and revives you at 50% HP. Triggers automatically.', effect: { type: 'revive' } },

  // ── Boosters ────────────────────────────────────────────────
  { slug: 'midas-charm', name: 'Midas Charm', icon: 'coins', category: 'booster', rarity: 'rare', price: 150, currency: 'gold', stackable: true,
    description: 'Doubles the gold of your next 3 cleared challenges.', effect: { type: 'buff', buff: 'gold_mult', value: 2, charges: 3 } },
  { slug: 'sage-elixir', name: 'Sage Elixir', icon: 'brain', category: 'booster', rarity: 'epic', price: 3, currency: 'diamonds', stackable: true,
    description: 'Your next 3 first-time clears grant 1.5x IQ.', effect: { type: 'buff', buff: 'iq_mult', value: 1.5, charges: 3 } },
  { slug: 'scholars-bundle', name: "Scholar's Bundle", icon: 'library', category: 'booster', rarity: 'rare', price: 130, currency: 'gold', stackable: true,
    description: 'A bundle of 3 hint tokens at a discount.', effect: { type: 'hint', amount: 3 } },

  // ── Equipment ───────────────────────────────────────────────
  { slug: 'leather-tunic', name: 'Leather Tunic', icon: 'shirt', category: 'equipment', slot: 'armor', rarity: 'common', price: 120, currency: 'gold',
    description: 'Armor. Boss attacks deal 10% less damage.', effect: { type: 'stats', damageReduction: 0.1 } },
  { slug: 'obsidian-plate', name: 'Obsidian Plate', icon: 'shield', category: 'equipment', slot: 'armor', rarity: 'rare', price: 400, currency: 'gold',
    description: 'Armor forged in the Inferno. Boss attacks deal 25% less damage.', effect: { type: 'stats', damageReduction: 0.25 }, requires: { world: 2 } },
  { slug: 'coral-mail', name: 'Coral Mail', icon: 'shield-half', category: 'equipment', slot: 'armor', rarity: 'epic', price: 15, currency: 'diamonds',
    description: 'Living armor from the Abyss. Boss attacks deal 35% less damage.', effect: { type: 'stats', damageReduction: 0.35 }, requires: { world: 3 } },
  { slug: 'debuggers-blade', name: "Debugger's Blade", icon: 'sword', category: 'equipment', slot: 'weapon', rarity: 'common', price: 200, currency: 'gold',
    description: 'Weapon (cosmetic). A trusty blade displayed on your character card.', effect: { type: 'stats' } },
  { slug: 'syntax-saber', name: 'Syntax Saber', icon: 'wand', category: 'equipment', slot: 'weapon', rarity: 'epic', price: 10, currency: 'diamonds',
    description: 'Weapon (cosmetic). A glowing saber that hums in perfect syntax.', effect: { type: 'stats' }, requires: { world: 2 } },
  { slug: 'chrono-amulet', name: 'Chrono Amulet', icon: 'timer', category: 'equipment', slot: 'accessory', rarity: 'rare', price: 300, currency: 'gold',
    description: 'Accessory. Every challenge timer starts with +60 seconds.', effect: { type: 'stats', timeBonusSec: 60 } },
  { slug: 'lens-of-insight', name: 'Lens of Insight', icon: 'search', category: 'equipment', slot: 'accessory', rarity: 'rare', price: 350, currency: 'gold',
    description: 'Accessory. The first hint in every challenge is free (no star penalty).', effect: { type: 'stats', freeHints: 1 }, requires: { world: 2 } },
  { slug: 'ring-of-fortune', name: 'Ring of Fortune', icon: 'gem', category: 'equipment', slot: 'accessory', rarity: 'epic', price: 12, currency: 'diamonds',
    description: 'Accessory. +20% gold from every challenge.', effect: { type: 'stats', goldBonusPct: 20 }, requires: { world: 3 } },

  // ── Cosmetics ───────────────────────────────────────────────
  { slug: 'skin-crimson-knight', name: 'Crimson Knight', icon: 'user', category: 'cosmetic', slot: 'skin', rarity: 'common', price: 150, currency: 'gold',
    description: 'Skin. Inferno-red armor plating for your avatar.', effect: { type: 'look', value: 'crimson' } },
  { slug: 'skin-abyssal-diver', name: 'Abyssal Diver', icon: 'user', category: 'cosmetic', slot: 'skin', rarity: 'rare', price: 250, currency: 'gold',
    description: 'Skin. Deep-sea blues from the drowned city.', effect: { type: 'look', value: 'abyss' }, requires: { world: 2 } },
  { slug: 'skin-desert-nomad', name: 'Desert Nomad', icon: 'user', category: 'cosmetic', slot: 'skin', rarity: 'rare', price: 300, currency: 'gold',
    description: 'Skin. Sun-bleached robes of the Scorched Sands.', effect: { type: 'look', value: 'sand' }, requires: { world: 3 } },
  { slug: 'skin-eden-warden', name: 'Eden Warden', icon: 'user', category: 'cosmetic', slot: 'skin', rarity: 'epic', price: 20, currency: 'diamonds',
    description: 'Skin. Overgrown with the last living code.', effect: { type: 'look', value: 'eden' }, requires: { world: 4 } },
  { slug: 'aura-ember', name: 'Ember Aura', icon: 'flame', category: 'cosmetic', slot: 'aura', rarity: 'rare', price: 220, currency: 'gold',
    description: 'Aura. Flickering flames surround your avatar.', effect: { type: 'look', value: 'ember' } },
  { slug: 'aura-tide', name: 'Tide Aura', icon: 'waves', category: 'cosmetic', slot: 'aura', rarity: 'rare', price: 8, currency: 'diamonds',
    description: 'Aura. A slow, glowing current.', effect: { type: 'look', value: 'tide' }, requires: { world: 2 } },
  { slug: 'victory-confetti', name: 'Confetti Burst', icon: 'party-popper', category: 'cosmetic', slot: 'victory', rarity: 'common', price: 100, currency: 'gold',
    description: 'Victory animation. Celebrate every clear with confetti.', effect: { type: 'look', value: 'confetti' } },
  { slug: 'victory-fireworks', name: 'Fireworks', icon: 'sparkles', category: 'cosmetic', slot: 'victory', rarity: 'epic', price: 10, currency: 'diamonds',
    description: 'Victory animation. Light up the sky after every win.', effect: { type: 'look', value: 'fireworks' }, requires: { world: 3 } },

  // ── Boss loot (cannot be bought) ────────────────────────────
  { slug: 'packet-ward', name: 'Packet Ward', icon: 'radio', category: 'equipment', slot: 'accessory', rarity: 'rare', purchasable: false, price: 0,
    description: 'Loot from the Packet Wraith. Accessory: +30 seconds on every timer and +10% gold.', effect: { type: 'stats', timeBonusSec: 30, goldBonusPct: 10 } },
  { slug: 'inferno-crown', name: 'Inferno Crown', icon: 'crown', category: 'cosmetic', slot: 'aura', rarity: 'legendary', purchasable: false, price: 0,
    description: 'Loot from the Inferno Lord. Aura: a crown of living fire.', effect: { type: 'look', value: 'inferno' } },
  { slug: 'trident-of-tides', name: 'Trident of Tides', icon: 'anchor', category: 'equipment', slot: 'weapon', rarity: 'legendary', purchasable: false, price: 0,
    description: 'Loot from the Abyssal Kraken. Weapon: boss attacks deal 10% less damage.', effect: { type: 'stats', damageReduction: 0.1 } },
  { slug: 'sunforged-mail', name: 'Sunforged Mail', icon: 'sun', category: 'equipment', slot: 'armor', rarity: 'legendary', purchasable: false, price: 0,
    description: 'Loot from the Sun Pharaoh. Armor: 40% less damage and +60 seconds on every timer.', effect: { type: 'stats', damageReduction: 0.4, timeBonusSec: 60 } },
  { slug: 'crown-of-eden', name: 'Crown of Eden', icon: 'leaf', category: 'cosmetic', slot: 'skin', rarity: 'legendary', purchasable: false, price: 0,
    description: 'Loot from the Null Sovereign. Skin: the radiant form of a true Code Soul.', effect: { type: 'look', value: 'radiant' } },
];
