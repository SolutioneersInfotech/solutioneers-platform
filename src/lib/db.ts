import mongoose, { type Mongoose } from "mongoose";
import { setServers } from "node:dns/promises";
import { isIP } from "node:net";

const MONGODB_URI = process.env.MONGODB_URI;

type MongooseCache = {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
};

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache =
  globalThis.mongooseCache ??
  (globalThis.mongooseCache = { conn: null, promise: null });

export async function connectDB(): Promise<Mongoose> {
  if (!MONGODB_URI) throw new Error("Database is not configured");
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    // Optional resolver override for local networks that reject Node's SRV lookups.
    const resolvers = process.env.MONGODB_DNS_SERVERS?.split(",").map(
      (server) => server.trim(),
    );
    if (resolvers?.length && resolvers.every((server) => isIP(server)))
      setServers(resolvers);
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 10000,
    };

    cached.promise = mongoose.connect(MONGODB_URI as string, opts);
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}
