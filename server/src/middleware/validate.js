const ApiError = require('../utils/apiError');

/**
 * Validate a request segment ('body', 'query', or 'params') against a Zod schema.
 */
function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const message = result.error.issues
        .map((issue) => {
          const path = issue.path.length > 0 ? `${issue.path.join('.')}: ` : '';
          return `${path}${issue.message}`;
        })
        .join('; ');

      return next(ApiError.badRequest(message || 'Validation failed', 'VALIDATION_ERROR'));
    }

    req[source] = result.data;
    return next();
  };
}

module.exports = {
  validate,
};
