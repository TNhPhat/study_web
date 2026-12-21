import { beforeAll, afterAll, expect, it } from "vitest";
import { MongoMemoryReplSet } from "mongodb-memory-server-core";
import { MongoClient, ObjectId } from "mongodb";
import { randomBytes } from "node:crypto";
import { account } from "../fixtures/accounts";
let rs: MongoMemoryReplSet, client: MongoClient;
beforeAll(async () => {
  rs = await MongoMemoryReplSet.create({
    binary: { version: "8.0.12" },
    replSet: { count: 1 },
  });
  process.env.MONGODB_URI = rs.getUri("study_test");
  process.env.BETTER_AUTH_URL = "http://localhost:3000";
  process.env.BETTER_AUTH_SECRET = randomBytes(32).toString("hex");
  client = (await import("../../src/db/client")).client();
});
afterAll(async () => {
  await client?.close();
  await rs?.stop();
});
it("sets up twice and rolls back failed writes", async () => {
  const { setup } = await import("../../src/db/setup");
  await setup();
  await setup();
  const c = client.db().collection("subjects");
  await expect(
    client.withSession((s) =>
      s.withTransaction(async () => {
        await c.insertOne({ owner: "a", name: "x", key: "x" }, { session: s });
        throw Error("rollback");
      }),
    ),
  ).rejects.toThrow("rollback");
  expect(await c.countDocuments()).toBe(0);
});
it("denies missing credentials and isolates signed sessions", async () => {
  const { auth } = await import("../../src/server/auth");
  const a = auth();
  expect(await a.api.getSession({ headers: new Headers() })).toBeNull();
  const user = account();
  const res = await a.api.signUpEmail({ body: user, asResponse: true });
  expect(res.status).toBe(200);
  const headers = new Headers({
    cookie: res.headers.get("set-cookie")!.split(";")[0],
  });
  expect((await a.api.getSession({ headers }))?.user.email).toBe(user.email);
  await a.api.signOut({ headers });
  expect(await a.api.getSession({ headers })).toBeNull();
});
it("rejects cross-origin writes, private asset reads and quota races", async () => {
  const { guard } = await import("../../src/server/http");
  expect(() =>
    guard(
      new Request("http://localhost:3000", {
        method: "POST",
        headers: { origin: "https://example.invalid" },
      }),
    ),
  ).toThrow();
  const { reserve, privateAsset } = await import("../../src/server/assets");
  const owner = new ObjectId().toHexString();
  const uploads = await Promise.allSettled([
    reserve(owner, 800, 1000),
    reserve(owner, 800, 1000),
  ]);
  expect(uploads.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  const ok = uploads.find((r) => r.status === "fulfilled");
  if (ok?.status !== "fulfilled") throw Error("reservation");
  expect(await privateAsset("other", ok.value)).toBeNull();
  expect(await privateAsset(owner, ok.value)).toBeNull();
});
