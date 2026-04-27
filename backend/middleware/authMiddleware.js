const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret123');

      req.user = await User.findById(decoded.id).select('-password');
      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ error: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    // If running in development without MongoDB, allow mock user bypass
    if (!process.env.MONGODB_URI) {
      req.user = { _id: 'mock_user_123', credits: 999 };
      return next();
    }
    res.status(401).json({ error: 'Not authorized, no token' });
  }
};

module.exports = { protect };
