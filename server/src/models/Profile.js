const { Schema, model } = require('mongoose');
module.exports = model('Profile', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  bio: { type: String, default: '', maxlength: 500 },
  city: { type: String, default: '', maxlength: 80 },
  githubUsername: { type: String, default: '', maxlength: 39 },
  skills: [String],
}, { timestamps: true }));
