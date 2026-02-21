const mongoose = require('mongoose');

const UrlSchema = new mongoose.Schema(
  {
    original_url: { type: String, required: true, index: true, unique: true },
    short_url: { type: Number, required: true, index: true, unique: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Url', UrlSchema);
