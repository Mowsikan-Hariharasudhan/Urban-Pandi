const express = require('express');
const router = express.Router();
const serviceRequestController = require('../controllers/serviceRequest.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

// Public routes
router.get('/', serviceRequestController.getAllServiceRequests);

// Protected routes (place specific routes before general ones)
router.get('/my-requests', verifyToken, serviceRequestController.getMyServiceRequests); // Move this line up
router.post('/', verifyToken, upload.single('image'), serviceRequestController.createServiceRequest);
router.put('/:id', verifyToken, upload.single('image'), serviceRequestController.updateServiceRequest);
router.delete('/:id', verifyToken, serviceRequestController.deleteServiceRequest);
router.post('/:id/comments', verifyToken, serviceRequestController.addComment);
router.put('/:id/status', verifyToken, serviceRequestController.updateStatus);

// General public route (should be after specific ones)
router.get('/:id', serviceRequestController.getServiceRequestById); // Keep this line here

module.exports = router;