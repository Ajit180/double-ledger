const { z } = require("zod");

const fitsBcryptLimit = (password) => Buffer.byteLength(password, "utf8") <= 72;
const bcryptLimitMessage = "Password must be 72 UTF-8 bytes or fewer";

const registerSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    email: z.string().trim().toLowerCase().email().max(254),
    password: z.string().min(8).refine(fitsBcryptLimit, {
      message: bcryptLimitMessage,
    }),
  })
  .strict();

const loginSchema = z
  .object({
    email: z.string().trim().toLowerCase().email().max(254),
    password: z.string().min(1).refine(fitsBcryptLimit, {
      message: bcryptLimitMessage,
    }),
  })
  .strict();

module.exports = { registerSchema, loginSchema };
