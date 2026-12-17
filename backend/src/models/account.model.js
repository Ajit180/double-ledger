const mongoose = require("mongoose");

const accountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    type: {
      type: String,
      enum: ["USER", "SYSTEM"],
      default: "USER",
      required: true,
    },
    balance: {
      type: Number,
      required: true,
      default: 0,
      validate: {
        validator(value) {
          return Number.isSafeInteger(value) && (this.type === "SYSTEM" || value >= 0);
        },
        message: "Balance must be a safe integer and user accounts cannot be negative",
      },
    },
    currency: {
      type: String,
      required: true,
      default: "INR",
      immutable: true,
    },
    status: {
      type: String,
      enum: ["ACTIVE", "FROZEN"],
      default: "ACTIVE",
      required: true,
    },
  },
  { timestamps: true },
);

accountSchema.index(
  { userId: 1 },
  { unique: true, partialFilterExpression: { userId: { $type: "objectId" } } },
);

module.exports = mongoose.model("Account", accountSchema);
