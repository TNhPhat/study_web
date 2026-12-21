import { client, db } from "./client";
if (!db().databaseName.endsWith("_test"))
  throw Error("Seed requires a dedicated _test database");
try {
  await db()
    .collection("subjects")
    .updateOne(
      { owner: "fixture", key: "statistics" },
      { $setOnInsert: { name: "Statistics" } },
      { upsert: true },
    );
} finally {
  await client().close();
}
