const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contact.controller');
const { verifyToken } = require('../middleware/auth.middleware');

// Submit contact form
router.post('/', contactController.submitContactForm);

// Business contact form
router.post('/business/:businessId', contactController.contactBusiness);

// Get contacts (protected)
router.get('/', verifyToken, contactController.getContacts);

module.exports = router;