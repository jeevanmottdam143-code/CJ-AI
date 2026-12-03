const { Schema, model } = require('mongoose');
module.exports = model('Expense', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  amount: { type: Number, required: true, min: [0, 'Amount must be positive'] },
  type: { type: String, enum: ['income', 'expense'], default: 'expense' },
  category: { type: String, default: 'Other', maxlength: 60 },
  date: { type: Date, default: Date.now },
}, { timestamps: true }));
