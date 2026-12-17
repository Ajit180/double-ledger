const express = require("express");
const { rateLimit } = require("express-rate-limit");
const authController = require("../controllers/auth.controller");
const requireAuth = require("../middlewares/auth");
const validateBody = require("../middlewares/validate");
const { loginSchema, registerSchema } = require("../validators/auth.validators");
const { z } = require("zod");

const router = express.Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    error: { code: "RATE_LIMITED", message: "Too many authentication requests" },
  },
});
const refreshSchema = z
  .object({ refreshToken: z.string().min(1).max(4096) })
  .strict();

router.post(
  "/register",
  authLimiter,
  validateBody(registerSchema),
  authController.register,
);
router.post("/login", authLimiter, validateBody(loginSchema), authController.login);
router.post(
  "/refresh",
  authLimiter,
  validateBody(refreshSchema),
  authController.refresh,
);
router.post("/logout", requireAuth, authController.logout);

module.exports = router;
