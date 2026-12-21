import { actor, failure, Problem } from "@/server/http";
import { run } from "@/server/study";
import { readFile } from "node:fs/promises";
import { z } from "zod";
async function handle(
  r: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  try {
    const user = await actor(r),
      path = (await params).path.join("/");
    const routes: Record<string, RegExp> = {
      GET: /^(prompts|me|subjects|subjects\/\w+\/quizzes|grants|quizzes\/\w+\/draft|attempts\/\w+)$/,
      PATCH: /^(me|quizzes\/\w+\/draft|attempts\/\w+|grants\/\w+)$/,
      DELETE: /^grants\/\w+$/,
      POST: /^(library|imports\/validate|imports\/\w+\/confirm|subjects|subjects\/\w+\/quizzes|quizzes\/\w+\/publish|attempts|attempts\/\w+\/(check|pause|resume|submit|abandon)|grants|shares\/resolve|duplicates)$/,
    };
    if (!routes[r.method]?.test(path)) throw new Problem(405, "INVALID");
    if (path === "prompts") {
      const root = "specs/001-practice-quizzes/";
      return Response.json(
        await Promise.all(
          [
            "prompt.txt",
            "prompt-dap-an-ai.txt",
            "prompt-giai-thich.txt",
            "de-mau.md",
          ].map((f) => readFile(root + f, "utf8")),
        ),
      );
    }

    const body = ["GET", "DELETE"].includes(r.method)
      ? {}
      : z.record(z.string(), z.unknown()).parse(await r.json());
    return Response.json(await run(user, r.method, path, body), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (e) {
    return failure(e);
  }
}
export { handle as GET, handle as POST, handle as DELETE, handle as PATCH };
