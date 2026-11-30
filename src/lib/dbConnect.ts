import mongoose from "mongoose";

type MongooseCache = {
  promise: Promise<typeof mongoose> | null;
};

const globalForMongoose = globalThis as typeof globalThis & {
  mongooseCache?: MongooseCache;
};

const cached = (globalForMongoose.mongooseCache ??= { promise: null });

async function dbConnect(): Promise<void> {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI must be configured");
  }

  if (mongoose.connection.readyState === 1) return;
  if (mongoose.connection.readyState === 0) cached.promise = null;

  cached.promise ??= mongoose.connect(process.env.MONGODB_URI, {
    dbName: "silentsandesh",
    maxPoolSize: 10,
  });

  try {
    await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
}

export default dbConnect;
