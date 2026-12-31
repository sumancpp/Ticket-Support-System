const ApiError = require('../utils/apiError');
const { sendError } = require('../utils/apiResponse');

/**
 * Catch-all handler for unmatched routes.
 */
function notFoundHandler(req, _res, next) {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`, 'ROUTE_NOT_FOUND'));
}

/**
 * Normalize known error types into the standard { success: false, error: { code, message } } shape.
 * Never exposes stack traces to the client.
 */
function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    return sendError(res, err.statusCode, err.code, err.message);
  }

  if (err.type === 'entity.parse.failed' && err instanceof SyntaxError) {
    return sendError(res, 400, 'INVALID_JSON', 'Malformed JSON request body');
  }

  if (err.name === 'ValidationError' && err.errors) {
    const message = Object.values(err.errors)
      .map((e) => e.message)
      .join('; ');
    return sendError(res, 400, 'VALIDATION_ERROR', message || 'Validation failed');
  }

  if (err.name === 'CastError') {
    return sendError(res, 400, 'INVALID_ID', `Invalid ${err.path || 'identifier'}`);
  }

  if (err.code === 11000) {
    const field = err.keyPattern ? Object.keys(err.keyPattern)[0] : 'field';
    return sendError(res, 409, 'DUPLICATE_KEY', `${field} already exists`);
  }

  if (err.name === 'JsonWebTokenError') {
    return sendError(res, 401, 'INVALID_TOKEN', 'Invalid authentication token');
  }

  if (err.name === 'TokenExpiredError') {
    return sendError(res, 401, 'TOKEN_EXPIRED', 'Authentication token expired');
  }

  console.error('Unhandled error:', err.message);
  return sendError(res, 500, 'INTERNAL_ERROR', 'Internal server error');
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
