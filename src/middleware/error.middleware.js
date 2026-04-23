const { ApiError } = require("../utils/apiError");

/**
 * Global error handling middleware.
 * Catches all errors thrown in route handlers and middleware,
 * normalizes them into a consistent JSON response format.
 * In development, includes the error stack for debugging.
 */
function errorHandler(err, req, res, next) {
  let error = err;

  // If it is not our custom ApiError, wrap it
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || "Internal Server Error";
    error = new ApiError(statusCode, message, [], err.stack);
  }

  const response = {
    success: false,
    message: error.message,
    errors: error.errors,
    ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
  };

  console.error(`[error] ${error.statusCode} - ${error.message}`);

  res.status(error.statusCode).json(response);
}

module.exports = { errorHandler };
