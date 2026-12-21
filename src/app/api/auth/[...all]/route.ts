import { auth } from "@/server/auth";
import { ensureConnected } from "@/db/client";
async function handle(req: Request) {
  if (
    req.method !== "GET" ||
    req.headers.has("cookie") ||
    new URL(req.url).pathname.includes("/callback/")
  ) {
    try {
      await ensureConnected();
    } catch (error) {
      console.error(
        "Authentication database unavailable",
        error instanceof Error ? error.name : "ConnectionError",
      );
      return Response.json(
        { code: "DB_UNAVAILABLE", message: "Database temporarily unavailable" },
        {
          status: 503,
          headers: { "Retry-After": "15", "Cache-Control": "no-store" },
        },
      );
    }
  }
  return auth().handler(req);
}
export { handle as GET, handle as POST };
