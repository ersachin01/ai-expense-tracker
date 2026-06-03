const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  description: { type: String, required: true, trim: true },
  amount:      { type: Number, required: true, min: 0 },
  category:    {
    type: String,
    enum: ['Food','Transport','Shopping','Entertainment','Health','Education','Other'],
    default: 'Other'
  },
  date:  { type: String, required: true },
  note:  { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);
