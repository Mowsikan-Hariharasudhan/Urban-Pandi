const express = require('express');
const router = express.Router();
const controller = require('../controllers/providerOffering.controller');
const { verifyToken, isCustomer } = require('../middleware/auth.middleware');
const multer = require('multer');
const path = require('path');

// multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Protected first (specific path)
router.get('/my-offerings', verifyToken, isCustomer, controller.getMyOfferings);

// Public listing & single
router.get('/', controller.getAllOfferings);
router.get('/:id', controller.getOfferingById);

// CRUD for business owners
router.post('/', verifyToken, isCustomer, upload.single('image'), controller.createOffering);
router.put('/:id', verifyToken, isCustomer, upload.single('image'), controller.updateOffering);
router.delete('/:id', verifyToken, isCustomer, controller.deleteOffering);
router.put('/:id/status', verifyToken, isCustomer, controller.updateStatus);

module.exports = router;
