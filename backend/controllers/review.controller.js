const Review = require('../models/review.model');
const Business = require('../models/business.model');

// Create a new review
exports.createReview = async (req, res) => {
  try {
    const { businessId, rating, comment } = req.body;
    
    // Check if user has already reviewed this business
    const existingReview = await Review.findOne({
      business: businessId,
      user: req.user._id
    });
    
    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this business' });
    }
    
    const newReview = new Review({
      business: businessId,
      user: req.user._id,
      rating,
      comment
    });
    
    await newReview.save();
    
    // Update business average rating
    const reviews = await Review.find({ business: businessId });
    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / reviews.length;
    
    await Business.findByIdAndUpdate(businessId, { rating: averageRating.toFixed(1) });
    
    res.status(201).json(newReview);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get reviews for a business
exports.getBusinessReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ business: req.params.businessId })
      .populate('user', 'firstName lastName')
      .sort({ createdAt: -1 });
    
    res.status(200).json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update a review
exports.updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    // Check if user is the author of the review
    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only update your own reviews' });
    }
    
    const updatedReview = await Review.findByIdAndUpdate(
      req.params.id,
      { rating: req.body.rating, comment: req.body.comment },
      { new: true }
    );
    
    // Update business average rating
    const reviews = await Review.find({ business: review.business });
    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / reviews.length;
    
    await Business.findByIdAndUpdate(review.business, { rating: averageRating.toFixed(1) });
    
    res.status(200).json(updatedReview);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete a review
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    // Check if user is the author of the review
    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own reviews' });
    }
    
    const businessId = review.business;
    
    await Review.findByIdAndDelete(req.params.id);
    
    // Update business average rating
    const reviews = await Review.find({ business: businessId });
    
    if (reviews.length > 0) {
      const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
      const averageRating = totalRating / reviews.length;
      await Business.findByIdAndUpdate(businessId, { rating: averageRating.toFixed(1) });
    } else {
      // If no reviews left, reset rating to 0
      await Business.findByIdAndUpdate(businessId, { rating: 0 });
    }
    
    res.status(200).json({ message: 'Review deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};