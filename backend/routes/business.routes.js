const express = require('express');
const router = express.Router();
const businessController = require('../controllers/business.controller');
const { verifyToken, isBusinessOwner } = require('../middleware/auth.middleware');

const multer = require('multer'); // Import multer
const path = require('path'); // Import path module

// Configure multer for file uploads
const storage = multer.diskStorage({
destination: (req, file, cb) => {
cb(null, 'uploads/'); // Images will be stored in the 'uploads' directory
},
filename: (req, file, cb) => {
cb(null, Date.now() + path.extname(file.originalname)); // Unique filename
},
});

const upload = multer({ storage: storage });

// Public routes
router.get('/', businessController.getAllBusinesses);
router.get('/search', businessController.searchBusinesses);

// Protected routes (place specific routes before general ones)
router.get('/my-businesses', verifyToken, isBusinessOwner, businessController.getMyBusinesses);
router.post('/', verifyToken, isBusinessOwner, upload.single('image'), businessController.createBusiness); // Add upload.single('image') middleware
router.put('/:id', verifyToken, isBusinessOwner, upload.single('image'), businessController.updateBusiness); // ADDED: upload.single('image') middleware
router.delete('/:id', verifyToken, isBusinessOwner, businessController.deleteBusiness);

// Public routes
router.get('/', businessController.getAllBusinesses);
router.get('/search', businessController.searchBusinesses);

// Protected routes (place specific routes before general ones)
router.get('/my-businesses', verifyToken, isBusinessOwner, businessController.getMyBusinesses); // This route will now handle all 'my listings' requests
router.post('/', verifyToken, isBusinessOwner, businessController.createBusiness);
router.put('/:id', verifyToken, isBusinessOwner, businessController.updateBusiness);
router.delete('/:id', verifyToken, isBusinessOwner, businessController.deleteBusiness);

// General route for getting business by ID (should be last among GET routes)
router.get('/:id', businessController.getBusinessById);

module.exports = router;