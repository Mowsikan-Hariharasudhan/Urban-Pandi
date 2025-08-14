const mongoose = require('mongoose');

const providerOfferingSchema = new mongoose.Schema({
  provider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  serviceArea: { // operating location label
    type: String,
    required: true,
    trim: true
  },
  pricingType: {
    type: String,
    enum: ['fixed', 'starting-from', 'hourly', 'quote'],
    default: 'quote'
  },
  basePrice: { // interpreted per pricingType
    type: Number
  },
  contactPhone: {
    type: String,
    required: true,
    trim: true
  },
  contactEmail: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  whatsappNumber: {
    type: String,
    trim: true
  },
  image: {
    type: String,
    default: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=400&h=300&fit=crop'
  },
  status: {
    type: String,
    enum: ['active', 'paused'],
    default: 'active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

providerOfferingSchema.index({ title: 'text', description: 'text', category: 'text', serviceArea: 'text' });

const ProviderOffering = mongoose.model('ProviderOffering', providerOfferingSchema);
module.exports = ProviderOffering;
