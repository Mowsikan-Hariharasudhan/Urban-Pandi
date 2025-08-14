const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema({
  request: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest', required: true },
  seeker: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // owner of the request
  provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // business sending offer
  message: { type: String, trim: true },
  proposedPrice: { type: Number },
  status: { type: String, enum: ['sent', 'accepted', 'declined', 'withdrawn'], default: 'sent' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

offerSchema.index({ request: 1, provider: 1 });

offerSchema.pre('save', function(next) { this.updatedAt = new Date(); next(); });

module.exports = mongoose.model('Offer', offerSchema);
