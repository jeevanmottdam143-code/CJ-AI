const { Schema, model } = require('mongoose');
const str = { type: String, default: '', maxlength: 5000 };
module.exports = model('Resume', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  fullName: str, email: str, phone: str, title: str, summary: str,
  skills: [String], experience: str, education: str, projects: str,
}, { timestamps: true }));
