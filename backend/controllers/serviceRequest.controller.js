const ServiceRequest = require('../models/serviceRequest.model');

// Get all service requests with optional filtering
exports.getAllServiceRequests = async (req, res) => {
  try {
    const { category, location, status } = req.query;
    const filter = {};
    
    if (category && category !== 'All Categories') {
      filter.category = category;
    }
    
    if (location && location !== 'All Locations') {
      filter.location = location;
    }

    if (status) {
      filter.status = status;
    }
    
    const requests = await ServiceRequest.find(filter)
      .sort({ createdAt: -1 })
      .populate('requester', 'firstName lastName email');
    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get a single service request by ID
exports.getServiceRequestById = async (req, res) => {
  try {
    const { id } = req.params;
    const request = await ServiceRequest.findById(id)
      .populate('requester', 'firstName lastName')
      .populate('comments.user', 'firstName lastName'); // Populate user details for comments

    if (!request) {
      return res.status(404).json({ message: 'Service request not found' });
    }
    res.status(200).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a new service request
exports.createServiceRequest = async (req, res) => {
  try {
    const requestData = {
      ...req.body,
      requester: req.user._id,
      image: req.file ? `/uploads/${req.file.filename}` : undefined
    };

    const newRequest = new ServiceRequest(requestData);
    await newRequest.save();
    
    res.status(201).json(newRequest);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get user's service requests
exports.getMyServiceRequests = async (req, res) => {
  try {
    const requests = await ServiceRequest.find({ requester: req.user._id })
      .sort({ createdAt: -1 });
    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update a service request
exports.updateServiceRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = {
      ...req.body,
      image: req.file ? `/uploads/${req.file.filename}` : req.body.image
    };

    const request = await ServiceRequest.findById(id);
    if (!request) {
      return res.status(404).json({ message: 'Service request not found' });
    }

    if (request.requester.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this request' });
    }

    const updatedRequest = await ServiceRequest.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );
    
    res.status(200).json(updatedRequest);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete a service request
exports.deleteServiceRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const request = await ServiceRequest.findById(id);
    
    if (!request) {
      return res.status(404).json({ message: 'Service request not found' });
    }

    if (request.requester.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this request' });
    }

    await ServiceRequest.findByIdAndDelete(id);
    res.status(200).json({ message: 'Service request deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add a comment to a service request
exports.addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    const request = await ServiceRequest.findById(id);
    if (!request) {
      return res.status(404).json({ message: 'Service request not found' });
    }

    request.comments.push({
      user: req.user._id,
      text
    });

    await request.save();
    res.status(200).json(request);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update request status
exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const request = await ServiceRequest.findById(id);
    if (!request) {
      return res.status(404).json({ message: 'Service request not found' });
    }

    if (request.requester.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this request' });
    }

    request.status = status;
    await request.save();
    
    res.status(200).json(request);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};