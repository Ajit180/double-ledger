const app = require("./app");
const connectDatabase = require("./config/db");
const env = require("./config/env");
const logger = require("./utils/logger");
const dns = require("node:dns");

dns.setServers(["8.8.8.8", "1.1.1.1"]);

async function start() {
  await connectDatabase();

  const server = app.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, "Wallet API listening");
  });

  const shutdown = (signal) => {
    logger.info({ signal }, "Shutting down");
    server.close(async (err) => {
      if (err) {
        logger.error({ err }, "HTTP server shutdown failed");
        process.exitCode = 1;
      }
      const mongoose = require("mongoose");
      await mongoose.disconnect();
    });
  };

  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
}

start().catch((err) => {
  logger.fatal({ err }, "Unable to start Wallet API");
  process.exitCode = 1;
});
