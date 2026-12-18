const app = require("./app");
const connectDatabase = require("./config/db");
const env = require("./config/env");
const logger = require("./utils/logger");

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
      await connectDatabase.disconnect();
    });
  };

  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
}

start().catch((err) => {
  logger.fatal({ err }, "Unable to start Wallet API");
  process.exitCode = 1;
});
