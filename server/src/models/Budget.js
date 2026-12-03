const { Schema, model } = require('mongoose');
module.exports = model('Budget', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  month: { type: String, required: true, match: /^\d{4}-\d{2}$/ }, // e.g. 2026-12
  category: { type: String, default: 'overall', maxlength: 60 },
  limit: { type: Number, required: true, min: 0 },
}, { timestamps: true }));
