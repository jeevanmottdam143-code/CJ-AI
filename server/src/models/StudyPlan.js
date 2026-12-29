const { Schema, model } = require('mongoose');
module.exports = model('StudyPlan', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  subject: { type: String, required: true, trim: true, maxlength: 100 },
  topic: { type: String, default: '', maxlength: 200 },
  dueDate: Date,
  done: { type: Boolean, default: false },
}, { timestamps: true }));
