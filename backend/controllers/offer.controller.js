const Offer = require('../models/offer.model');
const ServiceRequest = require('../models/serviceRequest.model');

// Provider creates an offer for a service request
exports.createOffer = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { message, proposedPrice } = req.body;
    const serviceRequest = await ServiceRequest.findById(requestId);
    if (!serviceRequest) return res.status(404).json({ message: 'Service request not found' });
    if (serviceRequest.requester.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot send offer to your own request' });
    }
    const existing = await Offer.findOne({ request: requestId, provider: req.user._id, status: { $in: ['sent'] } });
    if (existing) return res.status(409).json({ message: 'You already sent an active offer for this request' });
    const offer = await Offer.create({
      request: requestId,
      seeker: serviceRequest.requester,
      provider: req.user._id,
      message,
      proposedPrice
    });
    await offer.populate('provider', 'firstName lastName');
    res.status(201).json(offer);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Seeker (request owner) views offers for their request
exports.getOffersForRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const serviceRequest = await ServiceRequest.findById(requestId);
    if (!serviceRequest) return res.status(404).json({ message: 'Service request not found' });
    if (serviceRequest.requester.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view offers for this request' });
    }
    const offers = await Offer.find({ request: requestId })
      .sort({ createdAt: -1 })
      .populate('provider', 'firstName lastName email');
    res.status(200).json(offers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Provider views their sent offers
exports.getMyOffers = async (req, res) => {
  try {
    const offers = await Offer.find({ provider: req.user._id })
      .sort({ createdAt: -1 })
      .populate('request', 'title status')
      .populate('seeker', 'firstName lastName');
    res.status(200).json(offers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update offer status (seeker accepts/declines; provider can withdraw)
exports.updateOfferStatus = async (req, res) => {
  try {
    const { offerId } = req.params;
    const { status } = req.body; // accepted | declined | withdrawn
    const offer = await Offer.findById(offerId);
    if (!offer) return res.status(404).json({ message: 'Offer not found' });
    if (status === 'withdrawn') {
      if (offer.provider.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Only the provider can withdraw the offer' });
      }
    } else if (['accepted', 'declined'].includes(status)) {
      if (offer.seeker.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Only the requester can accept or decline the offer' });
      }
    } else {
      return res.status(400).json({ message: 'Invalid status transition' });
    }
    offer.status = status;
    await offer.save();
    res.status(200).json(offer);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get seeker notifications for offers with status accepted or declined
exports.getSeekerNotifications = async (req, res) => {
  try {
  // Include new 'sent' offers as notifications for seekers
  const notifications = await Offer.find({ seeker: req.user._id, status: { $in: ['sent', 'accepted', 'declined'] } })
      .sort({ updatedAt: -1 })
      .populate('provider', 'firstName lastName')
      .populate('request', 'title');
    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
