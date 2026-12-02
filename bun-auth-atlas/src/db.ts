// FILE 1: Connect to MongoDB Atlas
// Mongoose is a library that makes talking to MongoDB easier.
import mongoose from "mongoose";

export async function connectDB(): Promise<void> {
  // Bun loads .env for us, so the value is already in Bun.env
  const uri = Bun.env.MONGODB_URI;

  if (!uri) {
    console.error("❌ MONGODB_URI is missing. Copy .env.example to .env and paste your Atlas link.");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log(`✅ Connected to MongoDB (database: ${mongoose.connection.name})`);
  } catch (error) {
    console.error("❌ Could not connect to MongoDB. Check the link, the password and Network Access in Atlas.");
    console.error(error);
    process.exit(1); // stop the app: login without a database is useless
  }
}
