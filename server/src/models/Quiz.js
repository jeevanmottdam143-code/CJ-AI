const { Schema, model } = require('mongoose');
module.exports = model('Quiz', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  topic: { type: String, required: true, maxlength: 200 },
  questions: [Schema.Types.Mixed],
  score: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
}, { timestamps: true }));
