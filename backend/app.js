const express = require("express");
const crypto = require("node:crypto");
const cors = require("cors");
const helmet = require("helmet");
const pinoHttp = require("pino-http");
const env = require("./config/env");
const logger = require("./utils/logger");
const authRoutes = require("./routes/auth.routes");
const errorHandler = require("./middlewares/error-handler");
const AppError = require("./utils/app-error");

const app = express();
const allowedOrigins = [
  env.CLIENT_ORIGIN,
  "http://localhost:5173",
  "https://double-ledger.vercel.app",
].map((origin) => new URL(origin).origin);

app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "16kb" }));
app.use(
  pinoHttp({
    logger,
    genReqId(req, res) {
      const requestId = req.headers["x-request-id"];
      const id =
        typeof requestId === "string" && requestId.length <= 128
          ? requestId
          : crypto.randomUUID();
      res.setHeader("x-request-id", id);
      return id;
    },
  }),
);

app.get("/api/v1/health", (req, res) => {
  res.status(200).json({ success: true, data: { status: "ok" }, error: null });
});
app.use("/api/v1/auth", authRoutes);
app.use((req, res, next) => {
  next(new AppError(404, "NOT_FOUND", "Route not found"));
});
app.use(errorHandler);

module.exports = app;
