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
it("copies a whole published subject atomically and respects revocation", async () => {
  const src = await call("subjects", { name: "Biology" });
  for (const title of ["A", "B", "Draft"]) {
    const q = await call("subjects/" + src.id + "/quizzes", { ...quiz, title });
    if (title !== "Draft")
      await call("quizzes/" + q.id + "/publish", {
        lockVersion: 1,
        baseRevision: 0,
      });
  }
  const g = await call("grants", { target: src.id, right: "copy" });
  const copy = () =>
    call(
      "duplicates",
      { target: src.id, kind: "subject", title: "My biology" },
      "c",
    );
  await expect(copy()).rejects.toThrow();
  await call("shares/resolve", { token: g.token }, "c");
  const dest = await copy();
  await expect(copy()).rejects.toThrow();
  await call("grants/" + g.id, {}, "a", "DELETE");
  expect(
    await db()
      .collection("quizzes")
      .countDocuments({ owner: "c", subject: dest.id }),
  ).toBe(2);
  await expect(
    call("shares/resolve", { token: g.token }, "c"),
  ).rejects.toThrow();
  await expect(
    call(
      "duplicates",
      { target: src.id, kind: "subject", title: "Other" },
      "c",
    ),
  ).rejects.toThrow();
});
it("concurrent submission and expiry give one final result", async () => {
  const s = await call("subjects", { name: "Race" });
  const q = await call("subjects/" + s.id + "/quizzes", quiz);
  await call("quizzes/" + q.id + "/publish", {
    lockVersion: 1,
    baseRevision: 0,
  });
  const a = await call("attempts", { mode: "exam", quizId: q.id, minutes: 1 });
  const route = "attempts/" + a.id;
  const save = () =>
    call(route, { version: 1, selectedKeys: [0, 2] }, "a", "PATCH");
  expect(
    (await Promise.allSettled([save(), save()])).filter(
      (x) => x.status === "fulfilled",
    ),
  ).toHaveLength(1);
  await db()
    .collection("attempts")
    .updateOne({ quiz: q.id }, { $set: { deadline: new Date(0) } });
  const results = await Promise.all([
    call(route + "/submit", { version: 2 }),
    call(route, {}, "a", "GET"),
    save(),
  ]);
  for (const result of results)
    expect(result).toMatchObject({ active: false, score: 1 });
  expect(await db().collection("history").countDocuments({ quiz: q.id })).toBe(
    1,
  );
});
it("measures twenty warm sessions and parsing a hundred questions", async () => {
  const { parse, issues } = await import("../../src/features/imports/parser");
  const raw =
    "# Quiz" +
    Array.from(
      { length: 100 },
      (_, i) => "\n## Câu " + (i + 1) + "\nQ\n- [x] 1\n- [ ] 2",
    ).join("");
  const tick = performance.now();
  const content = parse(raw);
  expect(issues(content, {})).toHaveLength(0);
  const preview = performance.now() - tick;
  const sub = await call("subjects", { name: "Pilot" });
  const q = await call("subjects/" + sub.id + "/quizzes", content);
  await call("quizzes/" + q.id + "/publish", {
    lockVersion: 1,
    baseRevision: 0,
  });
  const g = await call("grants", { target: q.id, right: "take" });
  const sessions = await Promise.all(
    Array.from({ length: 20 }, async (_, i) => {
      const user = "pilot" + i;
      await call("shares/resolve", { token: g.token }, user);
      const a = await call(
        "attempts",
        { mode: "practice", quizId: q.id },
        user,
      );
      return { user, route: "attempts/" + a.id };
    }),
  );
  const times: number[] = [];
  for (let version = 1; version <= 6; version++)
    await Promise.all(
      sessions.map(async ({ user, route }) => {
        const start = performance.now();
        await call(
          route,
          { version, selectedKeys: [0], position: version },
          user,
          "PATCH",
        );
        if (version > 1) times.push(performance.now() - start);
      }),
    );
  console.log(
    "LOCAL_METRICS",
    JSON.stringify({
      previewMs: preview,
      p95Ms: times.sort((a, b) => a - b)[94],
      n: times.length,
    }),
  );
}, 30000);
it("validates imports without library writes and confirms exactly once", async () => {
  const sub = await call("subjects", { name: "Import" });
  const input = {
    text: "# Sample\n## Câu 1\nQ\n- [x] A\n- [ ] B",
    explanations: "# Giải thích\n## Câu 1\nWhy",
  };
  const result = (await query(
    "a",
    "POST",
    "imports/validate",
    input,
  )) as unknown as { previewId: string; quiz: Record<string, unknown> };
  expect(result.quiz).toMatchObject({ questions: [{ explanation: "Why" }] });
  expect(
    await db().collection("quizzes").countDocuments({ subject: sub.id }),
  ).toBe(0);
  const route = "imports/" + result.previewId + "/confirm";
  const body = { ...result.quiz, subject: sub.id, requestId: "test" };
  await expect(call(route, body, "b")).rejects.toThrow();
  const [a, b] = await Promise.all([call(route, body), call(route, body)]);
  expect(a.id).toBe(b.id);
  expect(
    await db().collection("quizzes").countDocuments({ subject: sub.id }),
  ).toBe(1);
  await expect(call(route, { ...body, title: "Changed" })).rejects.toThrow();
  await expect(call("imports/validate", { text: "bad" })).rejects.toMatchObject(
    { status: 422 },
  );
});
it("revokes edit before take across overlapping subject and quiz grants including images", async () => {
  const { canSeeImage } = await import("../../src/server/study");
  const { assets } = await import("../../src/db/assets");
  const { ObjectId } = await import("mongodb");
  const accountId = new ObjectId();
  const user = accountId.toString();
  await db()
    .collection("user")
    .insertOne({ _id: accountId, username: "namedreader" });
  const imageId = new ObjectId();
  await assets().insertOne({
    _id: imageId,
    owner: "a",
    size: 1,
    state: "ready",
    path: "uploads/" + imageId,
    expires: new Date(Date.now() + 60000),
    refs: [],
  });
  const s = await call("subjects", { name: "Private images" });
  const data = {
    ...quiz,
    images: { "images/x.png": imageId.toString() },
    questions: [{ ...quiz.questions[0], stem: "![Chart](images/x.png)" }],
  };
  const q = await call("subjects/" + s.id + "/quizzes", data);
  await call("quizzes/" + q.id + "/publish", {
    lockVersion: 1,
    baseRevision: 0,
  });
  const grant = await call("grants", { target: s.id, right: "edit" });
  const named = await call("grants", {
    target: q.id,
    right: "take",
    email: "namedreader",
  });
  await call("shares/resolve", { token: grant.token }, user);
  const draft = "quizzes/" + q.id + "/draft";
  const a = await call("attempts", { mode: "practice", quizId: q.id }, user);
  await call(draft, {}, user, "GET");
  await expect(
    call("grants/" + grant.id, {}, user, "DELETE"),
  ).rejects.toThrow();
  await call("grants/" + grant.id, {}, "a", "DELETE");
  await expect(
    call(draft, { ...data, lockVersion: 2, baseRevision: 1 }, user, "PATCH"),
  ).rejects.toMatchObject({ status: 403 });
  expect(await canSeeImage(user, imageId.toString())).toBe(true);
  expect(await call("attempts/" + a.id, {}, user, "GET")).toMatchObject({
    active: true,
  });
  await call("grants/" + named.id, {}, "a", "DELETE");
  expect(await canSeeImage(user, imageId.toString())).toBe(false);
  await expect(call("attempts/" + a.id, {}, user, "GET")).rejects.toMatchObject(
    { status: 403 },
  );
  await expect(
    call("attempts/" + a.id, { version: 1, selectedKeys: [1] }, user, "PATCH"),
  ).rejects.toMatchObject({ status: 403 });
});
it("retains checked practice, order and selections after 24 hours and blocks cross-account retries", async () => {
  const s = await call("subjects", { name: "Long practice" });
  const q = await call("subjects/" + s.id + "/quizzes", quiz);
  await call("quizzes/" + q.id + "/publish", {
    lockVersion: 1,
    baseRevision: 0,
  });
  const a = await call("attempts", {
    quizId: q.id,
    mode: "practice",
    shuffleOptions: true,
  });
  const path = "attempts/" + a.id;
  const checked = await call(path + "/check", {
    version: 1,
    selectedKeys: [1],
  });
  await call(path + "/pause", { version: 2 });
  await db()
    .collection("attempts")
    .updateOne(
      { quiz: q.id },
      { $set: { updated: new Date(Date.now() - 86400001) } },
    );
  const resumed = await call(path + "/resume", { version: 3 });
  for (const field of ["questions", "answers", "position", "checked"] as const)
    expect(Reflect.get(resumed, field)).toEqual(Reflect.get(checked, field));
  await call(path + "/submit", { version: 4 });
  const g = await call("grants", { target: q.id, right: "take" });
  await call("shares/resolve", { token: g.token }, "reader");
  await expect(
    call(
      "attempts",
      { quizId: q.id, mode: "practice", sourceAttemptId: a.id },
      "reader",
    ),
  ).rejects.toThrow();
});
it("maps stable option ids and retries a lost answer response exactly once", async () => {
  const sub = await call("subjects", { name: "Replay" });
  const sheet = await call("subjects/" + sub.id + "/quizzes", {
    ...quiz,
    questions: [
      {
        ...quiz.questions[0],
        optionIds: ["one", "two", "three"],
        locked: false,
      },
    ],
  });
  await call("quizzes/" + sheet.id + "/publish", {
    lockVersion: 1,
    baseRevision: 0,
  });
  const attempt = await call("attempts", {
    quizId: sheet.id,
    mode: "practice",
    shuffleOptions: true,
  });
  const route = "attempts/" + attempt.id;
  const body = {
    version: 1,
    questionKey: "q",
    requestId: "replay",
    selectedKeys: ["one", "three"],
  };
  const save = (patch = {}) => call(route, { ...body, ...patch }, "a", "PATCH");
  await expect(save({ questionKey: "missing" })).rejects.toThrow();
  expect((await save()).version).toBe(2);
  expect((await save()).version).toBe(2);
  await expect(save({ selectedKeys: ["two"] })).rejects.toMatchObject({
    status: 409,
  });
  expect((await call(route + "/submit", { version: 2 })).score).toBe(1);
});
it("returns profile fields and tracks only questions affected by a context edit", async () => {
  const { ObjectId } = await import("mongodb");
  const owner = new ObjectId();
  await db()
    .collection("user")
    .insertOne({ _id: owner, name: "Old", email: "owner@example.invalid" });
  const actor = owner.toString();
  expect(
    await call(
      "me",
      { displayName: "Updated", interfaceLocale: "vi" },
      actor,
      "PATCH",
    ),
  ).toMatchObject({
    profile: { displayName: "Updated", interfaceLocale: "vi" },
  });
  const sub = await call("subjects", { name: "Updated" }, actor);
  const content = {
    ...quiz,
    contexts: { C1: "Chart" },
    questions: [
      { ...quiz.questions[0], context: "C1" },
      { ...quiz.questions[0], id: "q2" },
    ],
  };
  const q = await call("subjects/" + sub.id + "/quizzes", content, actor);
  const root = "quizzes/" + q.id;
  await call(root + "/publish", { lockVersion: 1, baseRevision: 0 }, actor);
  expect(
    await call(
      root + "/draft",
      {
        ...content,
        contexts: { C1: "New chart" },
        lockVersion: 2,
        baseRevision: 1,
      },
      actor,
      "PATCH",
    ),
  ).toMatchObject({ affected: ["q"] });
});
