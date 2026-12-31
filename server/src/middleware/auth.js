const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/apiError');

/**
 * Verify Bearer JWT, load the current user from MongoDB, and attach it to req.user.
 */
async function authenticate(req, _res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(ApiError.unauthorized('Missing or invalid authorization header'));
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next(ApiError.unauthorized('Missing authentication token'));
  }

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(ApiError.unauthorized('Authentication token expired', 'TOKEN_EXPIRED'));
    }
    return next(ApiError.unauthorized('Invalid authentication token', 'INVALID_TOKEN'));
  }

  try {
    const userId = payload.sub || payload.id;
    const user = userId ? await User.findById(userId) : null;

    if (!user) {
      return next(ApiError.unauthorized('User no longer exists', 'UNAUTHORIZED'));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  authenticate,
};
