const mongoose = require('mongoose');

const historySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['resume', 'cover-letter', 'linkedin'], required: true },
  title: { type: String, default: 'Untitled' },
  input: { type: Object },
  result: { type: Object },
  createdAt: { type: Date, default: Date.now },
});

historySchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('History', historySchema);
