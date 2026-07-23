const ApiError = require('../utils/ApiError');

/**
 * Middleware factory to validate request against a Zod schema
 */
const validate = (schema) => async (req, res, next) => {
  try {
    const parsed = await schema.parseAsync({
      body: req.body,
      query: req.query,
      params: req.params
    });

    // Replace req object properties with parsed/transformed values safely
    if (parsed.body) req.body = parsed.body;
    if (parsed.query) req.query = parsed.query;
    if (parsed.params) req.params = parsed.params;

    next();
  } catch (error) {
    if (error.name === 'ZodError') {
      const formattedErrors = error.errors.map(err => ({
        field: err.path.join('.').replace(/^(body|query|params)\./, ''),
        message: err.message
      }));
      return next(ApiError.badRequest('Validation Error', formattedErrors));
    }
    next(error);
  }
};

module.exports = validate;
