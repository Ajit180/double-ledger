const bcrypt = require("bcrypt");
const crypto = require("node:crypto");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Account = require("../models/account.model");
const User = require("../models/user.model");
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
  const session = await mongoose.startSession();
  let createdUser;

  try {
    await session.withTransaction(async () => {
      const [user] = await User.create(
        [
          {
            name,
            email: email.toLowerCase(),
            passwordHash: await bcrypt.hash(password, 12),
          },
        ],
        { session },
      );

      await Account.create([{ userId: user._id }], { session });
      createdUser = user;
    });
  } catch (err) {
    if (err && err.code === 11000) {
      throw new AppError(409, "EMAIL_IN_USE", "An account with that email exists");
    }
    throw err;
  } finally {
    await session.endSession();
  }

  return res
    .status(201)
    .json({ success: true, data: { user: publicUser(createdUser) }, error: null });
}

async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+passwordHash",
  );
  const passwordMatches =
    user && (await bcrypt.compare(password, user.passwordHash));

  if (!passwordMatches) {
    throw new AppError(401, "UNAUTHORIZED", "Invalid email or password");
  }

  const tokens = issueTokens(user);
  user.refreshTokenHash = hashToken(tokens.refreshToken);
  await user.save();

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
  const user = await User.findOne({
    _id: payload.sub,
    refreshTokenHash: currentHash,
  }).select("+refreshTokenHash");

  if (!user || user.role !== payload.role) {
    throw new AppError(401, "UNAUTHORIZED", "Invalid or expired refresh token");
  }

  const tokens = issueTokens(user);
  const updatedUser = await User.findOneAndUpdate(
    { _id: user._id, refreshTokenHash: currentHash },
    { $set: { refreshTokenHash: hashToken(tokens.refreshToken) } },
    { new: true },
  );

  if (!updatedUser) {
    throw new AppError(401, "UNAUTHORIZED", "Refresh token has already been used");
  }

  return res.status(200).json({
    success: true,
    data: { ...tokens, user: publicUser(updatedUser) },
    error: null,
  });
}

async function logout(req, res) {
  await User.updateOne(
    { _id: req.auth.userId },
    { $set: { refreshTokenHash: null } },
  );

  return res.status(200).json({
    success: true,
    data: { message: "Logged out" },
    error: null,
  });
}

module.exports = { register, login, refresh, logout };
