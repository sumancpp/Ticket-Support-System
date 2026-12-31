/**
 * Send a standardized success JSON response: { success: true, data }.
 */
function sendSuccess(res, data, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
  });
}

/**
 * Send a standardized error JSON response: { success: false, error: { code, message } }.
 */
function sendError(res, statusCode = 500, code = 'INTERNAL_ERROR', message = 'Internal server error') {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
    },
  });
}

module.exports = {
  sendSuccess,
  sendError,
};
