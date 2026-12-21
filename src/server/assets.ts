import { ObjectId } from "mongodb";
import { get, del } from "@vercel/blob";
import sharp from "sharp";
import { assets, quota } from "../db/assets";
import { client } from "../db/client";
import { Problem } from "./http";
export async function reserve(
  owner: string,
  size: number,
  userLimit = 100000000,
) {
  if (!Number.isSafeInteger(size) || size < 1 || size > 4000000)
    throw new Problem(422, "INVALID");
  const _id = new ObjectId();
  for (const key of [owner, "project"])
    await quota().updateOne(
      { _id: key },
      { $setOnInsert: { bytes: 0 } },
      { upsert: true },
    );
  return client().withSession((s) =>
    s.withTransaction(async () => {
      for (const key of [owner, "project"]) {
        const cap = key === "project" ? 900000000 : userLimit;
        const ok = await quota().updateOne(
          { _id: key, bytes: { $lte: cap - size } },
          { $inc: { bytes: size } },
          { session: s },
        );
        if (!ok.matchedCount) throw new Problem(409, "STORAGE_QUOTA_EXCEEDED");
      }
      await assets().insertOne(
        {
          _id,
          owner,
          size,
          state: "pending",
          path: "uploads/" + _id.toHexString(),
          refs: [],
          expires: new Date(Date.now() + 86400000),
        },
        { session: s },
      );
      return _id.toHexString();
    }),
  );
}
export async function privateAsset(owner: string, id: string) {
  return assets().findOne({
    _id: new ObjectId(id),
    owner,
    state: { $ne: "pending" },
    $or: [{ state: "attached" }, { expires: { $gt: new Date() } }],
  });
}
export async function validateImage(bytes: Buffer) {
  const image = sharp(bytes, { limitInputPixels: 20000000 });
  const meta = await image.metadata();
  if (!["png", "jpeg"].includes(meta.format) || (meta.pages && meta.pages > 1))
    throw new Problem(422, "INVALID");
  await image.stats();
  return meta.format === "png" ? "image/png" : "image/jpeg";
}
export async function verifyUpload(id: string) {
  const a = await assets().findOne({ _id: new ObjectId(id), state: "pending" });
  if (!a) return;
  const blob = await get(a.path, { access: "private" });
  if (!blob?.stream) throw new Problem(404, "MISSING");
  const bytes = Buffer.from(await new Response(blob.stream).arrayBuffer());
  if (bytes.length !== a.size) throw new Problem(422, "INVALID");
  await validateImage(bytes);
  await assets().updateOne(
    { _id: a._id, state: "pending" },
    { $set: { state: "ready" } },
  );
}
export async function expire() {
  for await (const a of assets().find({
    state: { $ne: "attached" },
    expires: { $lt: new Date() },
    refs: { $size: 0 },
  })) {
    await client()
      .withSession((s) =>
        s.withTransaction(async () => {
          const gone = await assets().findOneAndDelete(
            { _id: a._id, state: { $ne: "attached" }, refs: { $size: 0 } },
            { session: s },
          );
          if (gone)
            for (const key of [a.owner, "project"])
              await quota().updateOne(
                { _id: key },
                { $inc: { bytes: -a.size } },
                { session: s },
              );
          return Boolean(gone);
        }),
      )
      .then(async (gone) => {
        if (gone && !a.local && process.env.STUDY_LOCAL !== "1")
          await del(a.path);
      });
  }
}
