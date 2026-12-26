import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { seedDatabase } from "../data/seedData.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let memoryServer = null;

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI?.trim();

  if (mongoUri) {
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 4500 });
      console.log("Database connected (configured MONGO_URI)");
      await seedDatabase();
      return;
    } catch (err) {
      console.warn(
        `Configured MONGO_URI unreachable (${err.message}). Starting local persistent MongoDB fallback...`
      );
    }
  }

  try {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    const dbPath = path.resolve(__dirname, "../.mongo-data");
    fs.mkdirSync(dbPath, { recursive: true });

    try {
      memoryServer = await MongoMemoryServer.create({
        instance: {
          dbPath,
          storageEngine: "wiredTiger",
        },
      });
    } catch (persistErr) {
      console.warn("Persistent WiredTiger startup failed, using clean in-memory instance:", persistErr.message);
      memoryServer = await MongoMemoryServer.create();
    }

    const localUri = memoryServer.getUri();
    await mongoose.connect(localUri);
    console.log(`Database connected (local MongoDB fallback at ${localUri})`);
    await seedDatabase();
  } catch (fallbackErr) {
    console.error("Failed to connect to any MongoDB instance:", fallbackErr.message);
    throw fallbackErr;
  }
};

export default connectDB;
