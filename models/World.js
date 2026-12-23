const mongoose = require('mongoose');

const worldSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    order: { type: Number, required: true, unique: true, min: 1 },
    name: { type: String, required: true },
    theme: { type: String, enum: ['hell', 'ocean', 'desert', 'nature'], required: true },
    level: { type: String, required: true },
    subject: { type: String, required: true },
    tagline: String,
    intro: [String], // story paragraphs shown on first visit
    guide: { name: String, role: String }, // NPC who narrates the world
    palette: {
      primary: String,
      secondary: String,
      dark: String,
      accent: String,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model('World', worldSchema);
