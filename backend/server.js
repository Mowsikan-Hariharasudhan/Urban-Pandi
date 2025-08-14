const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth.routes');
const businessRoutes = require('./routes/business.routes');
const contactRoutes = require('./routes/contact.routes');
const serviceRequestRoutes = require('./routes/serviceRequest.routes');
const providerOfferingRoutes = require('./routes/providerOffering.routes');
const offerRoutes = require('./routes/offer.routes');
// Add this line with the other route imports
const reviewRoutes = require('./routes/review.routes');
// Load environment variables
dotenv.config();

// Initialize express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Add static file serving middleware
app.use('/uploads', express.static('uploads'));

// Import routes


// Add this line with the other app.use statements
app.use('/api/reviews', reviewRoutes);
app.use('/api/service-requests', serviceRequestRoutes);
app.use('/api/provider-offerings', providerOfferingRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/businesses', businessRoutes);
app.use('/api/contact', contactRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Madurai Business Directory API' });
});

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});