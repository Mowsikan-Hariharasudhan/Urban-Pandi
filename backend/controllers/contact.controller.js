const Contact = require('../models/contact.model');
const Business = require('../models/business.model');

// Submit general contact form
exports.submitContactForm = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    
    const newContact = new Contact({
      name,
      email,
      phone,
      subject,
      message
    });
    
    await newContact.save();
    res.status(201).json({ message: 'Contact form submitted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Contact a specific business
exports.contactBusiness = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    const { businessId } = req.params;
    
    // Check if business exists
    const business = await Business.findById(businessId);
    if (!business) {
      return res.status(404).json({ message: 'Business not found' });
    }
    
    const newContact = new Contact({
      name,
      email,
      phone,
      subject: subject || `Inquiry about ${business.name}`,
      message,
      business: businessId
    });
    
    await newContact.save();
    res.status(201).json({ message: 'Business contact form submitted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get contacts (for admin or business owners)
exports.getContacts = async (req, res) => {
  try {
    let contacts;
    
    if (req.user.userType === 'business') {
      // Get business owned by user
      const businesses = await Business.find({ owner: req.user._id });
      const businessIds = businesses.map(business => business._id);
      
      // Get contacts for those businesses
      contacts = await Contact.find({ business: { $in: businessIds } })
        .sort({ createdAt: -1 });
    } else {
      // For admin, get all contacts
      contacts = await Contact.find().sort({ createdAt: -1 });
    }
    
    res.status(200).json(contacts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};