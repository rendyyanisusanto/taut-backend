const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { sendResponse } = require('../utils/response');

exports.protect = async (req, res, next) => {
  try {
    let token;
    
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return sendResponse(res, 401, 'Please log in to get access.');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await User.findByPk(decoded.id);
    if (!user) {
      return sendResponse(res, 401, 'The user belonging to this token no longer exists.');
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return sendResponse(res, 401, 'Invalid token. Please log in again.');
    }
    if (err.name === 'TokenExpiredError') {
      return sendResponse(res, 401, 'Your token has expired. Please log in again.');
    }
    next(err);
  }
};
