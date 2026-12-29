const { Schema, model } = require('mongoose');
module.exports = model('Note', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  content: { type: String, default: '', maxlength: 20000 },
  tags: [String],
}, { timestamps: true }));
