import mongoose from "mongoose";

export const ROLES = ["Admin", "Member"];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ROLES,
      default: "Member",
    },
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
