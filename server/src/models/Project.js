const { Schema, model } = require('mongoose');
module.exports = model('Project', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, default: '', maxlength: 1000 },
  status: { type: String, enum: ['idea', 'in-progress', 'done'], default: 'idea' },
  repoUrl: { type: String, default: '', maxlength: 300 },
  techStack: [String],
}, { timestamps: true }));
