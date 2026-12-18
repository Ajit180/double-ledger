const bcrypt = require("bcrypt");
const crypto = require("node:crypto");
const jwt = require("jsonwebtoken");
const prisma = require("../lib/prisma");
const env = require("../config/env");
const AppError = require("../utils/app-error");

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function issueTokens(user) {
  const claims = { role: user.role };
  return {
    accessToken: jwt.sign(claims, env.JWT_ACCESS_SECRET, {
      subject: user.id,
      expiresIn: env.ACCESS_TOKEN_TTL,
    }),
    refreshToken: jwt.sign(claims, env.JWT_REFRESH_SECRET, {
      subject: user.id,
      expiresIn: env.REFRESH_TOKEN_TTL,
    }),
  };
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

async function register(req, res) {
  const { name, email, password } = req.body;
  let createdUser;

  try {
    createdUser = await prisma.$transaction(async (transaction) => {
      const user = await transaction.user.create({
        data: {
          name,
          email: email.toLowerCase(),
          passwordHash: await bcrypt.hash(password, 12),
        },
      });

      await transaction.account.create({ data: { userId: user.id } });
      return user;
    });
  } catch (err) {
    if (err && err.code === "P2002") {
      throw new AppError(409, "EMAIL_IN_USE", "An account with that email exists");
    }
    throw err;
  }

  return res
    .status(201)
    .json({ success: true, data: { user: publicUser(createdUser) }, error: null });
}

async function login(req, res) {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      passwordHash: true,
    },
  });
  const passwordMatches =
    user && (await bcrypt.compare(password, user.passwordHash));

  if (!passwordMatches) {
    throw new AppError(401, "UNAUTHORIZED", "Invalid email or password");
  }

  const tokens = issueTokens(user);
  await prisma.user.update({
    where: { id: user.id },
    data: { refreshTokenHash: hashToken(tokens.refreshToken) },
  });

  return res
    .status(200)
    .json({ success: true, data: { ...tokens, user: publicUser(user) }, error: null });
}

async function refresh(req, res) {
  const { refreshToken } = req.body;
  let payload;
  try {
    payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
  } catch {
    throw new AppError(401, "UNAUTHORIZED", "Invalid or expired refresh token");
  }

  if (typeof payload !== "object" || typeof payload.sub !== "string") {
    throw new AppError(401, "UNAUTHORIZED", "Invalid or expired refresh token");
  }

  const currentHash = hashToken(refreshToken);
  const user = await prisma.user.findFirst({
    where: { id: payload.sub, refreshTokenHash: currentHash },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  if (!user || user.role !== payload.role) {
    throw new AppError(401, "UNAUTHORIZED", "Invalid or expired refresh token");
  }

  const tokens = issueTokens(user);
  const updatedUser = await prisma.user.updateMany({
    where: { id: user.id, refreshTokenHash: currentHash },
    data: { refreshTokenHash: hashToken(tokens.refreshToken) },
  });

  if (updatedUser.count !== 1) {
    throw new AppError(401, "UNAUTHORIZED", "Refresh token has already been used");
  }

  return res.status(200).json({
    success: true,
    data: { ...tokens, user: publicUser(user) },
    error: null,
  });
}

async function logout(req, res) {
  await prisma.user.updateMany({
    where: { id: req.auth.userId },
    data: { refreshTokenHash: null },
  });

  return res.status(200).json({
    success: true,
    data: { message: "Logged out" },
    error: null,
  });
}

module.exports = { register, login, refresh, logout };
