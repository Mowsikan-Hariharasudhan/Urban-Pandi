const ProviderOffering = require('../models/providerOffering.model');

// Get all provider offerings with optional filtering
exports.getAllOfferings = async (req, res) => {
  try {
    const { category, serviceArea, status } = req.query;
    const filter = {};
    if (category && category !== 'All Categories') filter.category = category;
    if (serviceArea && serviceArea !== 'All Locations') filter.serviceArea = serviceArea;
    if (status) filter.status = status;

    const offerings = await ProviderOffering.find(filter)
      .sort({ createdAt: -1 })
      .populate('provider', 'firstName lastName email');
    res.status(200).json(offerings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single offering
exports.getOfferingById = async (req, res) => {
  try {
    const offering = await ProviderOffering.findById(req.params.id)
      .populate('provider', 'firstName lastName email');
    if (!offering) return res.status(404).json({ message: 'Offering not found' });
    res.status(200).json(offering);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create offering
exports.createOffering = async (req, res) => {
  try {
    // Normalize incoming data
    const body = { ...req.body };
    if (body.pricingType === 'quote') {
      body.basePrice = undefined;
    } else if (body.basePrice === '') {
      body.basePrice = undefined;
    }
    const data = {
      ...body,
      provider: req.user._id,
      image: req.file ? `/uploads/${req.file.filename}` : undefined
    };
    const offering = new ProviderOffering(data);
    await offering.save();
    res.status(201).json(offering);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get provider's own offerings
exports.getMyOfferings = async (req, res) => {
  try {
    const offerings = await ProviderOffering.find({ provider: req.user._id })
      .sort({ createdAt: -1 });
    res.status(200).json(offerings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update offering
exports.updateOffering = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await ProviderOffering.findById(id);
    if (!existing) return res.status(404).json({ message: 'Offering not found' });
    if (existing.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this offering' });
    }

    // Sanitize and normalize payload
    const body = { ...req.body };
    // Never allow changing provider or id-meta via update
    delete body.provider;
    delete body._id;
    delete body.__v;
    delete body.createdAt;
    delete body.updatedAt;
    // Normalize basePrice with respect to pricingType
    if (body.pricingType === 'quote') {
      body.basePrice = undefined;
    } else if (body.basePrice === '') {
      body.basePrice = undefined;
    }

    const updateData = {
      ...body,
      image: req.file ? `/uploads/${req.file.filename}` : body.image || existing.image
    };

    const updated = await ProviderOffering.findByIdAndUpdate(id, updateData, { new: true });
    res.status(200).json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete offering
exports.deleteOffering = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await ProviderOffering.findById(id);
    if (!existing) return res.status(404).json({ message: 'Offering not found' });
    if (existing.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this offering' });
    }
    await ProviderOffering.findByIdAndDelete(id);
    res.status(200).json({ message: 'Offering deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update status (pause / activate)
exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'active' or 'paused'
    const existing = await ProviderOffering.findById(id);
    if (!existing) return res.status(404).json({ message: 'Offering not found' });
    if (existing.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this offering' });
    }
    existing.status = status;
    await existing.save();
    res.status(200).json(existing);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
