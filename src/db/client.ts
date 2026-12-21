import { MongoClient } from "mongodb";
const state = globalThis as typeof globalThis & { studyMongo?: MongoClient };
export function client() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw Error("MONGODB_URI is required");
  return (state.studyMongo ??= new MongoClient(uri, {
    maxPoolSize: 8,
    serverSelectionTimeoutMS: 8000,
  }));
}
export const db = () => client().db();
// The driver reuses a live topology and serializes concurrent connection attempts.
export async function ensureConnected() {
  await client().connect();
}
