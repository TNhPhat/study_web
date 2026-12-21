import { db } from "./client";
export type Asset = {
  owner: string;
  size: number;
  local?: import("mongodb").Binary;
  mime?: string;
  state: "pending" | "ready" | "attached";
  path: string;
  expires: Date;
  refs: string[];
};
export const assets = () => db().collection<Asset>("assets");
export const quota = () =>
  db().collection<{ _id: string; bytes: number }>("quota");
