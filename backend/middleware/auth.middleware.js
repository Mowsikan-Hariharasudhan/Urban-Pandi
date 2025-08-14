const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

exports.verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    } else if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    }
    return res.status(401).json({ message: 'Unauthorized' });
  }
};

exports.isBusinessOwner = async (req, res, next) => {
  try {
    if (req.user.userType !== 'business') {
      return res.status(403).json({ message: 'Require Business Owner Role' });
    }
    next();
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

exports.isCustomer = async (req, res, next) => {
  try {
    if (req.user.userType !== 'customer') {
      return res.status(403).json({ message: 'Require Customer Role' });
    }
    next();
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
