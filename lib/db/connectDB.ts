import mongoose from "mongoose";

const MONGODB_URL = process.env.MONGODB_URL;

if (!MONGODB_URL) {
  throw new Error("Please define MONGODB_URL in environment variables");
}

const DB_URI: string = MONGODB_URL;

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongoose: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongoose ?? {
  conn: null,
  promise: null,
};

global.mongoose = cached;

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    // We assign the promise here, but we wrap the actual connection logic
    cached.promise = mongoose.connect(DB_URI, opts).then((mongoose) => {
      console.log("✅ New MongoDB connection established");
      return mongoose;
    });
  }

  try {
    // Wait for the promise to resolve
    cached.conn = await cached.promise;
  } catch (error) {
    // ❌ If connection fails, clear the promise so the next request can try again
    cached.promise = null;
    console.error("❌ MongoDB connection error:", error);
    throw error; // Re-throw to let the calling function handle the UI state
  }

  return cached.conn;
}