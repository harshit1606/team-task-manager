import mongoose from "mongoose";

export async function connectDB() {
  // Railway MongoDB plugin often sets MONGO_URL; Atlas uses MONGODB_URI
  const uri = process.env.MONGODB_URI || process.env.MONGO_URL;
  if (!uri) {
    throw new Error("MONGODB_URI (or MONGO_URL) is not defined");
  }
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  console.log("MongoDB connected");
}
