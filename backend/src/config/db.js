const mongoose = require("mongoose");
const env = require("./env");
const logger = require("../utils/logger");

async function connectDatabase() {
  await mongoose.connect(env.MONGODB_URI);
  logger.info("Connected to MongoDB");
}

module.exports = connectDatabase;
