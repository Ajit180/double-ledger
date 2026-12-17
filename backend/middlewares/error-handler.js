const AppError = require("../utils/app-error");
const logger = require("../utils/logger");

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err && err.code === 11000) {
    err = new AppError(409, "EMAIL_IN_USE", "An account with that email exists");
  } else if (err && err.name === "ValidationError") {
    err = new AppError(400, "VALIDATION_ERROR", "Request data is invalid");
  } else if (err && err.type === "entity.parse.failed") {
    err = new AppError(400, "INVALID_JSON", "Request body must be valid JSON");
  } else if (err && err.type === "entity.too.large") {
    err = new AppError(413, "PAYLOAD_TOO_LARGE", "Request body is too large");
  }

  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const code = err instanceof AppError ? err.code : "INTERNAL_ERROR";
  const message =
    err instanceof AppError ? err.message : "An unexpected error occurred";

  if (statusCode >= 500) {
    logger.error({ err, requestId: req.id }, "Request failed");
  }

  return res.status(statusCode).json({
    success: false,
    data: null,
    error: { code, message },
  });
}

module.exports = errorHandler;
