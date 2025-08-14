const Business = require('../models/business.model');

// Get all businesses with optional filtering
exports.getAllBusinesses = async (req, res) => {
  try {
    const { category, location } = req.query;
    const filter = {};
    
    if (category && category !== 'All Categories') {
      filter.category = category;
    }
    
    if (location && location !== 'All Locations') {
      filter.location = location;
    }
    
    const businesses = await Business.find(filter).sort({ createdAt: -1 });
    res.status(200).json(businesses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Search businesses
exports.searchBusinesses = async (req, res) => {
  try {
    const { query, category, location } = req.query;
    const filter = {};
    
    if (query) {
      filter.$text = { $search: query };
    }
    
    if (category && category !== 'All Categories') {
      filter.category = category;
    }
    
    if (location && location !== 'All Locations') {
      filter.location = location;
    }
    
    const businesses = await Business.find(filter)
      .sort({ score: { $meta: 'textScore' } })
      .exec();
      
    res.status(200).json(businesses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get business by ID
exports.getBusinessById = async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);
    
    if (!business) {
      return res.status(404).json({ message: 'Business not found' });
    }
    
    res.status(200).json(business);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a new business
// REMOVE THIS ENTIRE BLOCK (lines 70-89)
/*
exports.createBusiness = async (req, res) => {
  try {
    const { name, category, description, address, location, phone, email, whatsapp, image } = req.body;
    
    const newBusiness = new Business({
      owner: req.user._id,
      name,
      businessName: name,
      category,
      description,
      address,
      location,
      phone,
      email,
      whatsapp: whatsapp || phone.replace(/\D/g, ''),
      image: image || 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=400&h=300&fit=crop'
    });
    
    const savedBusiness = await newBusiness.save();
    res.status(201).json(savedBusiness);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
*/

// Update business
exports.updateBusiness = async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);
    
    if (!business) {
      return res.status(404).json({ message: 'Business not found' });
    }
    
    // Check if user is the owner
    if (business.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only update your own business' });
    }
    
    const updateData = { ...req.body };

    // Handle image update
    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
    } else if (req.body.image === '') {
      // If the frontend sends an empty string for image, it means no new image and no existing image
      updateData.image = 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=400&h=300&fit=crop'; // Default image
    } else if (req.body.image) {
      // If no new file is uploaded but an image URL is sent (existing image)
      updateData.image = req.body.image;
    } else {
      // If no image data is sent at all, retain the existing image
      updateData.image = business.image;
    }

    const updatedBusiness = await Business.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    
    res.status(200).json(updatedBusiness);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete business
exports.deleteBusiness = async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);
    
    if (!business) {
      return res.status(404).json({ message: 'Business not found' });
    }
    
    // Check if user is the owner
    if (business.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own business' });
    }
    
    await Business.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Business deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get businesses owned by the current user
exports.getMyBusinesses = async (req, res) => {
  try {
    const businesses = await Business.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(businesses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Keep this createBusiness function (lines 146-172)
exports.createBusiness = async (req, res) => {
    try {
    const { name, category, description, address, location, phone, email, whatsapp } = req.body;
    const imagePath = req.file ? `/uploads/${req.file.filename}` : 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=400&h=300&fit=crop'; // Get image path from req.file or use default
    const newBusiness = new Business({
        owner: req.user._id,
        name,
        businessName: name,
        category,
        description,
        address,
        location,
        phone,
        email,
        whatsapp: whatsapp || phone.replace(/\D/g, ''),
        image: imagePath // Use the imagePath
      });
      
      const savedBusiness = await newBusiness.save();
      res.status(201).json(savedBusiness);}
      catch (error) {
        res.status(500).json({ message: error.message });
        }
        };