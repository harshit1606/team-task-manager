/**
 * Optional: create first admin user
 * Usage: node src/scripts/seedAdmin.js
 * Requires .env with MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { User } from "../models/User.js";

async function main() {
  const uri = process.env.MONGODB_URI;
  const email = process.env.ADMIN_EMAIL || "admin@example.com";
  const password = process.env.ADMIN_PASSWORD || "admin123";
  if (!uri) {
    console.error("Set MONGODB_URI");
    process.exit(1);
  }
  await mongoose.connect(uri);
  const existing = await User.findOne({ email });
  if (existing) {
    console.log("User exists:", email);
    process.exit(0);
  }
  const hashed = await bcrypt.hash(password, 12);
  await User.create({
    name: "Admin",
    email,
    password: hashed,
    role: "Admin",
  });
  console.log("Admin created:", email);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
