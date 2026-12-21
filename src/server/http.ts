import { db, ensureConnected } from "../db/client";
import { auth } from "./auth";
import { ZodError } from "zod";
export class Problem extends Error {
  constructor(
    public status: number,
    code: string,
    public current?: { lockVersion: number; baseRevision: number },
  ) {
    super(code);
  }
}
export function guard(r: Request) {
  if (
    !["GET", "HEAD"].includes(r.method) &&
    r.headers.get("origin") !== new URL(process.env.BETTER_AUTH_URL!).origin
  )
    throw new Problem(403, "FORBIDDEN");
}
export async function actor(r: Request) {
  guard(r);
  if (r.headers.has("cookie")) {
    try {
      await ensureConnected();
    } catch {
      throw new Problem(503, "DB_UNAVAILABLE");
    }
  }
  const session = await auth().api.getSession({ headers: r.headers });
  if (!session) throw new Problem(401, "SIGN_IN");
  const user = session.user.id;
  const bucket = Math.floor(Date.now() / 60000);
  const hit = await db()
    .collection<{ _id: string; count: number; expires: Date }>("limits")
    .findOneAndUpdate(
      { _id: user + ":" + bucket },
      {
        $inc: { count: 1 },
        $setOnInsert: { expires: new Date(Date.now() + 120000) },
      },
      { upsert: true, returnDocument: "after" },
    );
  if ((hit?.count ?? 0) > 240) throw new Problem(429, "RATE");
  return user;
}
export function failure(e: unknown) {
  const p =
    e instanceof Problem
      ? e
      : e instanceof ZodError
        ? new Problem(422, "INVALID")
        : (e as { code?: number })?.code === 11000
          ? new Problem(409, "DUPLICATE")
          : new Problem(500, "ERROR");
  return Response.json(
    { code: p.message, current: p.current },
    { status: p.status },
  );
}
