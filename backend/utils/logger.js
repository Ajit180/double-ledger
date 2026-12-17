const pino = require("pino");
const env = require("../config/env");

const logger = pino({
  level: env.NODE_ENV === "test" ? "silent" : env.NODE_ENV === "development" ? "debug" : "info",
  redact: [
    "req.headers.authorization",
    "req.headers.cookie",
    "password",
    "passwordHash",
    "refreshToken",
    "refreshTokenHash",
  ],
});

module.exports = logger;
