const User = require('../models/user.model');
const jwt = require('jsonwebtoken');

// Register a new user
exports.signup = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, userType } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create new user
    const newUser = new User({
      firstName,
      lastName,
      email,
      phone,
      password,
      userType
    });

    await newUser.save();

    // Removed: Automatic business profile creation during signup
    // If user is a business owner, create business profile
    // if (userType === 'business' && businessName) {
    //   const Business = require('../models/business.model');
    //   const newBusiness = new Business({
    //     owner: newUser._id,
    //     name: businessName,
    //     businessName,
    //     category: businessCategory,
    //     description: businessDescription || `${businessName} in Madurai`,
    //     address: businessAddress,
    //     location: businessAddress.split(',').pop().trim(),
    //     phone,
    //     email,
    //     whatsapp: phone.replace(/\D/g, '')
    //   });

    //   await newBusiness.save();
    // }

  // Generate JWT token (support unlimited if JWT_EXPIRATION=0 or 'none')
  const exp = process.env.JWT_EXPIRATION;
  const signOpts = (exp && exp !== '0' && exp.toLowerCase() !== 'none') ? { expiresIn: exp } : undefined;
  const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, signOpts);

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: newUser._id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
        userType: newUser.userType
      },
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password, userType } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if user type matches
    if (user.userType !== userType) {
      return res.status(400).json({ message: `Invalid account type. Please login as ${user.userType}` });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid password' });
    }

  // Generate JWT token (support unlimited if JWT_EXPIRATION=0 or 'none')
  const exp = process.env.JWT_EXPIRATION;
  const signOpts = (exp && exp !== '0' && exp.toLowerCase() !== 'none') ? { expiresIn: exp } : undefined;
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, signOpts);

    res.status(200).json({
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        userType: user.userType
      },
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Refresh token
exports.refreshToken = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }
    
    // Verify the current token (even if expired, we can still decode it)
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      // If token is expired, we can still decode it to get user info
      if (error.name === 'TokenExpiredError') {
        decoded = jwt.decode(token);
      } else {
        return res.status(401).json({ message: 'Invalid token' });
      }
    }
    
    // Find user
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
  // Generate new token (support unlimited if JWT_EXPIRATION=0 or 'none')
  const exp = process.env.JWT_EXPIRATION;
  const signOpts = (exp && exp !== '0' && exp.toLowerCase() !== 'none') ? { expiresIn: exp } : undefined;
  const newToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, signOpts);
    
    res.status(200).json({
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        userType: user.userType
      },
      token: newToken
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};