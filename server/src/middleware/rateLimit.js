const rateLimit = require('express-rate-limit');

/**
 * Create a rate limiter configured for authentication endpoints.
 */
function createAuthRateLimiter(options = {}) {
  return rateLimit({
    windowMs: options.windowMs || 15 * 60 * 1000,
    max: options.max || 20,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      return res.status(429).json({
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many requests, please try again later',
        },
      });
    },
  });
}

const authRateLimiter = createAuthRateLimiter();

module.exports = {
  authRateLimiter,
  createAuthRateLimiter,
};
