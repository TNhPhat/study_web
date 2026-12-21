import { client, db } from "./client";
import { pathToFileURL } from "node:url";
export async function setup() {
  const database = db();
  const collections: Record<string, string[]> = {
    subjects: ["owner", "name", "key"],
    assets: ["owner", "size", "state"],
    attempts: ["user", "quiz", "mode", "active"],
    quizzes: ["owner", "subject", "key"],
    revisions: ["quiz", "edition", "content"],
    grants: ["target", "right"],
    user: [],
    account: [],
    session: [],
    verification: [],
    quota: [],
    limits: [],
    previews: ["user", "expires"],
  };
  for (const [name, required] of Object.entries(collections)) {
    const validator = required.length
      ? { $jsonSchema: { bsonType: "object", required } }
      : {};
    try {
      await database.createCollection(name, { validator });
    } catch (e) {
      if ((e as { code?: number }).code !== 48) throw e;
      if (required.length) await database.command({ collMod: name, validator });
    }
  }
  for (const [name, fields] of Object.entries({
    user: ["email", "username"],
    account: ["providerId accountId"],
    session: ["token"],
    subjects: ["owner key"],
    quizzes: ["subject key"],
    revisions: ["quiz edition"],
    grants: ["digest"],
  })) {
    for (const f of fields)
      await database
        .collection(name)
        .createIndex(
          Object.fromEntries(f.split(" ").map((k) => [k, 1 as const])),
          { unique: true, sparse: true },
        );
  }
  await database
    .collection("attempts")
    .createIndex(
      { user: 1, quiz: 1, mode: 1 },
      { unique: true, partialFilterExpression: { active: true } },
    );
  await database
    .collection("previews")
    .createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
  await database.collection("attempts").createIndex({ active: 1, deadline: 1 });
  await database
    .collection("limits")
    .createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  setup().finally(() => client().close());
