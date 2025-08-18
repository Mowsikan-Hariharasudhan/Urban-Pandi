const express = require('express');
const router = express.Router();
const controller = require('../controllers/offer.controller');
const { verifyToken, isCustomer } = require('../middleware/auth.middleware');

// Provider (customer in provider mode) create offer
router.post('/:requestId', verifyToken, isCustomer, controller.createOffer);
// Seeker view offers for their request
router.get('/request/:requestId', verifyToken, controller.getOffersForRequest);
// Provider view own offers
router.get('/my', verifyToken, isCustomer, controller.getMyOffers);
// Update offer status
router.put('/:offerId/status', verifyToken, controller.updateOfferStatus);
// Seeker notification center
router.get('/notifications', verifyToken, isCustomer, controller.getSeekerNotifications);

module.exports = router;
