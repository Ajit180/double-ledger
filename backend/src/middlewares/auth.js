const jwt = require("jsonwebtoken");
const env = require("../config/env");
const AppError = require("../utils/app-error");

function requireAuth(req, res, next) {
  const authorization = req.get("authorization");
  const match = authorization && authorization.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return next(new AppError(401, "UNAUTHORIZED", "Authentication required"));
  }

  try {
    const payload = jwt.verify(match[1], env.JWT_ACCESS_SECRET);
    if (
      typeof payload !== "object" ||
      typeof payload.sub !== "string" ||
      !["USER", "ADMIN"].includes(payload.role)
    ) {
      throw new Error("Invalid access token claims");
    }
    req.auth = { userId: payload.sub, role: payload.role };
    return next();
  } catch {
    return next(new AppError(401, "UNAUTHORIZED", "Invalid or expired token"));
  }
}

module.exports = requireAuth;
