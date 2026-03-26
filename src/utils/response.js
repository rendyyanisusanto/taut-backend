/**
 * Standard API Response format
 * @param {Object} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Response message
 * @param {any} data - Response payload
 * @param {any} errors - Error details if any
 */
exports.sendResponse = (res, statusCode, message, data = null, errors = null) => {
  const success = statusCode >= 200 && statusCode < 300;
  res.status(statusCode).json({
    success,
    message,
    data,
    errors
  });
};
