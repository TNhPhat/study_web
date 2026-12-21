import { MongoMemoryReplSet } from "mongodb-memory-server-core";
import { it, expect, afterAll, beforeAll } from "vitest";
import { setup } from "../../src/db/setup";
import { client, db } from "../../src/db/client";
import { run as query } from "../../src/server/study";
let rs: MongoMemoryReplSet;
beforeAll(async () => {
  rs = await MongoMemoryReplSet.create({
    binary: { version: "8.0.12" },
    replSet: { count: 1 },
  });
  process.env.MONGODB_URI = rs.getUri("study_test");
  await setup();
});
afterAll(async () => {
  await client().close();
  await rs.stop();
});
const run = async (...args: Parameters<typeof query>) =>
  JSON.parse(JSON.stringify(await query(...args))) as {
    id: string;
    version: number;
    score: number;
    token: string;
    active: boolean;
  };
const call = (
  path: string,
  body: Record<string, unknown> = {},
  user = "a",
  method = "POST",
) => run(user, method, path, body);
const quiz = {
  title: "Q",
  contexts: {},
  questions: [
    {
      id: "q",
      stem: "Which?",
      options: ["A", "B", "C"],
      correct: [0, 2],
      explanation: "secret",
      locked: true,
    },
  ],
};
it("isolates subjects, validates draft version, protects exam answers and grades exact sets", async () => {
  const subject = await call("subjects", { name: "Math" });
  await expect(call("subjects", { name: "  math " })).rejects.toThrow();
  const q = await call("subjects/" + subject.id + "/quizzes", quiz);
  await expect(
    call("quizzes/" + q.id + "/draft", {}, "b", "GET"),
  ).rejects.toThrow();
  await call("quizzes/" + q.id + "/publish", {
    lockVersion: 1,
    baseRevision: 0,
  });
  await expect(
    call("quizzes/" + q.id + "/publish", { lockVersion: 1, baseRevision: 0 }),
  ).rejects.toThrow();
  const a = await call("attempts", {
    quizId: q.id,
    mode: "exam",
    shuffleOptions: true,
  });
  expect(JSON.stringify(a)).not.toContain("secret");
  expect(JSON.stringify(a)).not.toContain("correct");
  await expect(
    call("attempts/" + a.id + "/check", { version: 1, selectedKeys: [0, 2] }),
  ).rejects.toThrow();
  const update = await call(
    "attempts/" + a.id,
    { version: 1, position: 0, selectedKeys: [2, 0] },
    "a",
    "PATCH",
  );
  await expect(
    call(
      "attempts/" + a.id,
      { version: 1, position: 0, selectedKeys: [] },
      "a",
      "PATCH",
    ),
  ).rejects.toThrow();
  const result = await call("attempts/" + a.id + "/submit", {
    version: update.version,
  });
  expect(result.score).toBe(1);
  expect(
    (await call("attempts/" + a.id + "/submit", { version: update.version }))
      .score,
  ).toBe(1);
  const grant = await call("grants", { target: q.id, right: "take" });
  await call("shares/resolve", { token: grant.token }, "b");
  await expect(
    call("duplicates", { target: q.id, subject: subject.id }, "b"),
  ).rejects.toThrow();
  const exam = await call(
    "attempts",
    { quizId: q.id, mode: "exam", minutes: 1 },
    "b",
  );
  await db()
    .collection("attempts")
    .updateOne({ user: "b" }, { $set: { deadline: new Date(0) } });
  expect((await call("attempts/" + exam.id, {}, "b", "GET")).active).toBe(
    false,
  );
  await call("grants/" + grant.id, {}, "a", "DELETE");
  await expect(
    call("attempts", { quizId: q.id, mode: "practice" }, "b"),
  ).rejects.toThrow();
});
it("preserves the exact failed subset and shared context across edits and retries", async () => {
  const subject = await call("subjects", { name: "Context" });
  const draft = {
    ...quiz,
    contexts: { C01: "chart" },
    questions: ["first", "second"].map((id) => ({
      ...quiz.questions[0],
      context: "C01",
      id,
    })),
  };
  const q = await call("subjects/" + subject.id + "/quizzes", draft);
  await call("quizzes/" + q.id + "/publish", {
    lockVersion: 1,
    baseRevision: 0,
  });
  const start = { quizId: q.id, mode: "practice" };
  await expect(call("attempts", { ...start, minutes: 2 })).rejects.toThrow();
  const a = await call("attempts", start);
  const route = "attempts/" + a.id;
  await call(
    route,
    { version: 1, selectedKeys: [0], position: 1 },
    "a",
    "PATCH",
  );
  await call(route + "/submit", { version: 2, confirm: true });
  await call(
    "quizzes/" + q.id + "/draft",
    { ...draft, title: "Edited", lockVersion: 2, baseRevision: 1 },
    "a",
    "PATCH",
  );
  await call("quizzes/" + q.id + "/publish", {
    lockVersion: 3,
    baseRevision: 1,
  });
  const retry = await call("attempts", { ...start, sourceAttemptId: a.id });
  expect(retry).toMatchObject({
    title: "Q",
    scope: "retry",
    contexts: { C01: "chart" },
    questions: [{ id: "first" }],
  });
  await call("attempts/" + retry.id + "/abandon", {
    version: 1,
    confirm: true,
  });
  expect(await call("attempts", { ...start, filter: "new" })).toMatchObject({
    questions: [{ id: "second" }],
  });
});
it("checks live grant changes and keeps duplicates independent", async () => {
  const src = await call("subjects", { name: "Shared" });
  const dest = await call("subjects", { name: "Shared" }, "b");
  const q = await call("subjects/" + src.id + "/quizzes", quiz);
  await call("quizzes/" + q.id + "/publish", {
    lockVersion: 1,
    baseRevision: 0,
  });
  const grant = await call("grants", { target: src.id, right: "copy" });
  await call("shares/resolve", { token: grant.token }, "b");
  const copy = await call(
    "duplicates",
    { target: q.id, subject: dest.id },
    "b",
  );
  await call("grants/" + grant.id, { right: "edit" }, "a", "PATCH");
  const path = "quizzes/" + q.id + "/draft";
  const base = { ...quiz, lockVersion: 2, baseRevision: 1 };
  await call(path, { ...base, title: "Editor" }, "b", "PATCH");
  await expect(call(path, base, "a", "PATCH")).rejects.toMatchObject({
    status: 409,
  });
  const override = {
    ...base,
    title: "Owner",
    override: { lockVersion: 3, baseRevision: 1 },
  };
  await expect(call(path, override, "b", "PATCH")).rejects.toMatchObject({
    status: 403,
  });
  await call(path, override, "a", "PATCH");
  await expect(call(path, override, "a", "PATCH")).rejects.toMatchObject({
    status: 409,
  });
  await expect(call(path, base, "b", "PATCH")).rejects.toMatchObject({
    status: 409,
  });
  expect(await call(path, {}, "b", "GET")).toMatchObject({ title: "Owner" });
  await expect(
    call("duplicates", { target: q.id, subject: dest.id, title: "Other" }, "b"),
  ).rejects.toThrow();
  await call("grants/" + grant.id, {}, "a", "DELETE");
  await expect(
    call("quizzes/" + q.id + "/draft", {}, "b", "GET"),
  ).rejects.toThrow();
  expect(
    await call("quizzes/" + copy.id + "/draft", {}, "b", "GET"),
  ).toMatchObject({ title: "Q" });
});
it("persists locale and rejects unsupported changes", async () => {
  const user = (
    await db().collection("user").insertOne({ email: "test@example.invalid" })
  ).insertedId.toString();
  await call("me", { interfaceLocale: "en" }, user, "PATCH");
  await expect(
    call("me", { interfaceLocale: "fr" }, user, "PATCH"),
  ).rejects.toThrow();
  expect(await call("me", {}, user, "GET")).toMatchObject({ locale: "en" });
});
it("rejects malformed attempt settings", async () => {
  const sub = await call("subjects", { name: "Invalid" });
  const q = await call("subjects/" + sub.id + "/quizzes", quiz);
  await call("quizzes/" + q.id + "/publish", {
    lockVersion: 1,
    baseRevision: 0,
  });
  await expect(
    call("attempts", {
      quizId: q.id,
      mode: "practice",
      shuffleOptions: "false",
    }),
  ).rejects.toThrow();
});
it("rejects either stale editor field and archives one revision per publication", async () => {
  const sub = await call("subjects", { name: "Revisions" });
  const q = await call("subjects/" + sub.id + "/quizzes", quiz);
  const route = "quizzes/" + q.id;
  const publish = () =>
    call(route + "/publish", { lockVersion: 1, baseRevision: 0 });
  const outcomes = await Promise.allSettled([publish(), publish()]);
  expect(outcomes.filter((x) => x.status === "fulfilled")).toHaveLength(1);
  for (const [lockVersion, baseRevision] of [
    [1, 1],
    [2, 0],
  ]) {
    await expect(
      call(
        route + "/draft",
        { ...quiz, title: "stale", lockVersion, baseRevision },
        "a",
        "PATCH",
      ),
    ).rejects.toMatchObject({
      status: 409,
      current: { lockVersion: 2, baseRevision: 1 },
    });
  }
  expect(await call(route + "/draft", {}, "a", "GET")).toMatchObject({
    title: "Q",
    lockVersion: 2,
    baseRevision: 1,
  });
  expect(
    await db().collection("revisions").countDocuments({ quiz: q.id }),
  ).toBe(1);
});
