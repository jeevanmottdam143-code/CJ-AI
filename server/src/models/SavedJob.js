const { Schema, model } = require('mongoose');
module.exports = model('SavedJob', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, maxlength: 200 },
  company: { type: String, default: '', maxlength: 120 },
  url: { type: String, default: '', maxlength: 500 },
  location: { type: String, default: '', maxlength: 120 },
  status: { type: String, enum: ['saved', 'applied', 'interview', 'offer', 'rejected'], default: 'saved' },
}, { timestamps: true }));
