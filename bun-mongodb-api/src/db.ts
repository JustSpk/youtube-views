// STEP 1: Connect to MongoDB
// Mongoose is a library that makes talking to MongoDB easier.
import mongoose from "mongoose";

export async function connectDB(): Promise<void> {
  // Bun loads .env for us, so the value is already in Bun.env
  const uri = Bun.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/college";

  try {
    await mongoose.connect(uri);
    console.log("✅ Connected to MongoDB");
  } catch (error) {
    console.error("❌ Could not connect to MongoDB. Is it running?");
    console.error(error);
    process.exit(1); // stop the app: an API without a database is useless
  }
}
