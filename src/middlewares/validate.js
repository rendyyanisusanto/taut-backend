const { validationResult } = require('express-validator');
const { sendResponse } = require('../utils/response');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().reduce((acc, err) => {
      acc[err.path] = err.msg;
      return acc;
    }, {});
    
    return sendResponse(res, 400, 'Validation Error', null, formattedErrors);
  }
  next();
};

module.exports = validate;
