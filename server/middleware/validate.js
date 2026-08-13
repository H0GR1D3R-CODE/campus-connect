const { validationResult } = require('express-validator');
const { ApiError } = require('./errorHandler');

// Run after an array of express-validator checks to collect errors into
// the same JSON error shape the rest of the API uses.
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const message = errors
      .array()
      .map((e) => e.msg)
      .join(', ');
    return next(new ApiError(400, message));
  }
  next();
};

module.exports = validate;
