import { generateClientTokenFromReadWriteToken } from "@vercel/blob/client";
import { actor, failure, Problem } from "@/server/http";
import { reserve } from "@/server/assets";
import { z } from "zod";
export async function POST(r: Request) {
  try {
    const user = await actor(r);
    const local = process.env.STUDY_LOCAL === "1" && !process.env.VERCEL;
    if (!local && !process.env.BLOB_READ_WRITE_TOKEN)
      throw new Problem(503, "STORAGE");
    const { size } = z
      .object({ size: z.number().int().positive().max(4000000) })
      .parse(await r.json());
    const id = await reserve(user, size);
    if (local) return Response.json({ id, local });
    const pathname = "uploads/" + id;
    const token = await generateClientTokenFromReadWriteToken({
      pathname,
      allowedContentTypes: ["image/png", "image/jpeg"],
      maximumSizeInBytes: size,
      addRandomSuffix: false,
      allowOverwrite: false,
      validUntil: Date.now() + 600000,
    });
    return Response.json({ id, pathname, token });
  } catch (e) {
    return failure(e);
  }
}
