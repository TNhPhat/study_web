import { canSeeImage } from "@/server/study";
import { get } from "@vercel/blob";
import { actor, failure, Problem } from "@/server/http";
import { privateAsset, validateImage, verifyUpload } from "@/server/assets";
import { assets } from "@/db/assets";
import { Binary, ObjectId } from "mongodb";
type Params = { params: Promise<{ id: string }> };
export async function POST(r: Request, { params }: Params) {
  try {
    const user = await actor(r),
      { id } = await params;
    if (
      !(await assets().findOne({
        owner: user,
        _id: new ObjectId(id),
        expires: { $gt: new Date() },
      }))
    )
      throw new Problem(404, "MISSING");
    if (process.env.STUDY_LOCAL === "1" && !process.env.VERCEL) {
      const length = Number(r.headers.get("content-length"));
      if (!length || length > 4000000) throw new Problem(422, "INVALID");
      const bytes = Buffer.from(await r.arrayBuffer());
      const mime = await validateImage(bytes).catch(() => {
        throw new Problem(422, "INVALID");
      });
      const saved = await assets().updateOne(
        {
          _id: new ObjectId(id),
          owner: user,
          state: "pending",
          size: bytes.length,
        },
        { $set: { local: new Binary(bytes), mime, state: "ready" } },
      );
      if (!saved.modifiedCount) throw new Problem(409, "INVALID");
    } else await verifyUpload(id);
    return Response.json({ id });
  } catch (e) {
    return failure(e);
  }
}
export async function GET(r: Request, { params }: Params) {
  try {
    const user = await actor(r),
      { id } = await params;
    const asset =
      (await privateAsset(user, id)) ||
      ((await canSeeImage(user, id))
        ? await assets().findOne({ _id: new ObjectId(id) })
        : null);
    if (!asset) throw new Problem(404, "MISSING");
    if (asset.local && asset.mime)
      return new Response(new Uint8Array(asset.local.buffer), {
        headers: {
          "Content-Type": asset.mime,
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
        },
      });
    const result = await get(asset.path, { access: "private" });
    if (!result?.stream) throw new Problem(404, "MISSING");
    return new Response(result.stream, {
      headers: {
        "Content-Type": result.blob.contentType,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (e) {
    return failure(e);
  }
}
