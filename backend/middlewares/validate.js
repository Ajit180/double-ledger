const AppError = require("../utils/app-error");

function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(
        new AppError(400, "VALIDATION_ERROR", "Request body is invalid"),
      );
    }

    req.body = result.data;
    return next();
  };
}

module.exports = validateBody;
