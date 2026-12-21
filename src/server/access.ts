import { Problem } from "./http";
export function requireOwner(user: string, owner: string) {
  if (!user || user !== owner) throw new Problem(403, "FORBIDDEN");
}
