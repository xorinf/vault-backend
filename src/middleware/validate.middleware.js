const { ApiError } = require("../utils/apiError");

/**
 * Factory function that returns middleware for validating
 * request data against a Zod schema. The source parameter
 * determines which part of the request to validate:
 * "body", "query", or "params".
 */
function validate(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const errors = result.error.errors.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      }));

      return next(new ApiError(400, "Validation failed", errors));
    }

    // Replace with parsed data (includes defaults and transforms)
    req[source] = result.data;
    next();
  };
}

module.exports = { validate };
