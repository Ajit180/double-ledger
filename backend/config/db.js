const prisma = require("../lib/prisma");
const logger = require("../utils/logger");

async function connectDatabase() {
  await prisma.$connect();
  logger.info("Connected to PostgreSQL");
}

connectDatabase.disconnect = () => prisma.$disconnect();

module.exports = connectDatabase;
