import { expireAttempts } from "@/server/study";
import { expire } from "@/server/assets";
export async function GET(r: Request) {
  if (
    !process.env.CRON_SECRET ||
    r.headers.get("authorization") !== "Bearer " + process.env.CRON_SECRET
  )
    return new Response(null, { status: 403 });
  await expireAttempts();
  await expire();
  return Response.json({ ok: true });
}
