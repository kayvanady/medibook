
import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: true,
      trim: true,
    },

    code: {
      type: String,
      required: true,
      select: false,
    },

    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },

    purpose: {
      type: String,
      enum: ["register", "reset-password"],
      required: true,
    },

    attempts: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);


otpSchema.index(
  { phone: 1, purpose: 1 },
  { unique: true },
);

export default mongoose.models.OtpVerification ||
  mongoose.model("OtpVerification", otpSchema);
