import { ObjectId, type ClientSession } from "mongodb";
import { z } from "zod";
import { createHash, randomBytes, randomInt } from "node:crypto";
import { db, client } from "../db/client";
import {
  schema,
  parse,
  issues,
  requiresLock,
  mapExplanation,
  type Quiz,
} from "../features/imports/parser";
import { Problem } from "./http";
import { assets } from "../db/assets";
const id = (s: unknown) =>
  new ObjectId(
    z
      .string()
      .regex(/^[a-f0-9]{24}$/)
      .parse(s),
  );
const name = z.string().trim().min(1).max(180);
const key = (s: string) => s.normalize().toLowerCase();
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
function requireThat(ok: unknown, status = 422, code = "INVALID"): asserts ok {
  if (!ok) throw new Problem(status, code);
}
function shuffle<T>(list: T[]) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
type Grant = {
  target: string;
  owner: string;
  right: "take" | "edit" | "copy";
  digest?: string;
  recipients: string[];
  email?: string;
};
type Subject = { name: string; key: string; owner: string };
type Sheet = {
  owner: string;
  subject: string;
  key: string;
  title: string;
  version: number;
  draft: Quiz;
  published?: Quiz;
  edition: number;
};
type Attempt = {
  user: string;
  quiz: string;
  mode: "practice" | "exam";
  active: boolean;
  paused: boolean;
  edition: number;
  deadline: Date | null;
  items: Quiz;
  position: number;
  version: number;
  answers: number[][];
  checked: boolean[];
  score: number;
  wrong: number[];
  blank: number;
  sourceAttemptId?: string;
  scope: string;
  lastWrite?: string;
  updated: Date;
  abandoned?: boolean;
};
const attempts = () => db().collection<Attempt>("attempts");
const quizzes = () => db().collection<Sheet>("quizzes");
const sharing = () => db().collection<Grant>("grants");
const subjects = () => db().collection<Subject>("subjects");
async function grantsFor(user: string) {
  return sharing().find({ recipients: user }).toArray();
}
function rights(user: string, s: Sheet & { _id: ObjectId }, grants: Grant[]) {
  const owner = s.owner === user;
  const list = grants.filter(
    (g) =>
      g.owner === s.owner && [s.subject, s._id.toString()].includes(g.target),
  );
  return {
    owner,
    take: owner || (!!s.published && list.length > 0),
    edit: owner || (!!s.published && list.some((g) => g.right === "edit")),
    copy: owner || (!!s.published && list.some((g) => g.right === "copy")),
  };
}
async function access(
  user: string,
  quiz: string,
  action: "take" | "edit" | "copy" = "take",
) {
  const s = await quizzes().findOne({ _id: id(quiz) });
  requireThat(
    s && rights(user, s, await grantsFor(user))[action],
    403,
    "FORBIDDEN",
  );
  return s;
}
const summary = (s: Sheet & { _id: ObjectId }, edit: boolean) => ({
  id: s._id.toString(),
  subject: s.subject,
  title: edit ? s.title : s.published?.title,
  count: (edit ? s.draft : s.published)?.questions.length,
  published: !!s.published,
  version: s.version,
  lockVersion: s.version,
  baseRevision: s.edition,
});
function match(a: number[], b: number[]) {
  return a.length === b.length && a.every((k) => b.includes(k));
}
function view(a: Attempt & { _id: ObjectId }) {
  const { items, _id, user, lastWrite, ...rest } = a;
  void lastWrite;
  void user;
  return {
    ...rest,
    id: _id.toString(),
    attemptId: _id.toString(),
    savedAt: a.updated,
    deadlineAt: a.deadline,
    serverTime: new Date(),
    title: items.title,
    contexts: items.contexts,
    images: items.images,
    questions: items.questions.map((q, i) => ({
      id: q.id,
      stem: q.stem,
      context: q.context,
      options: q.options,
      optionIds: q.optionIds,
      multiple: q.correct.length > 1,
      ...(!a.active || a.checked[i]
        ? { correct: q.correct, explanation: q.explanation }
        : {}),
    })),
  };
}
async function record(a: Attempt, indices: number[], session: ClientSession) {
  const rows = indices
    .filter((i) => a.answers[i].length)
    .map((i) => ({
      updateOne: {
        filter: { _id: a.user + ":" + a.quiz + ":" + a.items.questions[i].id },
        update: {
          $set: {
            user: a.user,
            quiz: a.quiz,
            q: a.items.questions[i].id,
            ...(!match(a.answers[i], a.items.questions[i].correct)
              ? { wrong: true }
              : {}),
          },
        },
        upsert: true,
      },
    }));
  if (rows.length)
    await db()
      .collection<{
        _id: string;
        user: string;
        quiz: string;
        q: string;
        wrong?: boolean;
      }>("history")
      .bulkWrite(rows, { session });
}
async function finish(a: Attempt & { _id: ObjectId }) {
  return client().withSession((session) =>
    session.withTransaction(async () => {
      const current = await attempts().findOne({ _id: a._id }, { session });
      requireThat(current, 404, "MISSING");
      if (!current.active) return current;
      requireThat(current.version === a.version, 409, "CONFLICT");
      const wrong: number[] = [];
      let blank = 0;
      current.answers.forEach((x, i) => {
        if (!x.length) blank++;
        else if (!match(x, current.items.questions[i].correct)) wrong.push(i);
      });
      const patch = {
        active: false,
        blank,
        wrong,
        score: current.answers.length - blank - wrong.length,
        updated: new Date(),
      };
      await attempts().updateOne({ _id: a._id }, { $set: patch }, { session });
      await record(
        current,
        current.answers.map((_, i) => i),
        session,
      );
      return { ...current, ...patch };
    }),
  );
}
export async function expireAttempts(user?: string) {
  for await (const a of attempts()
    .find({
      active: true,
      deadline: { $lte: new Date() },
      ...(user ? { user } : {}),
    })
    .limit(100))
    await finish(a);
}
async function start(user: string, b: Record<string, unknown>) {
  z.object({
    shuffleQuestions: z.boolean().optional(),
    shuffleOptions: z.boolean().optional(),
    filter: z.enum(["all", "wrong", "new"]).nullish(),
    sourceAttemptId: z
      .string()
      .regex(/^[a-f0-9]{24}$/)
      .optional(),
  }).parse(b);
  const quiz = name.parse(b.quizId),
    s = await access(user, quiz);
  requireThat(s.published);
  const mode = z.enum(["practice", "exam"]).parse(b.mode);
  const minutes =
    b.minutes == null
      ? 0
      : z.number().int().positive().max(1440).parse(b.minutes);
  requireThat(!minutes || mode === "exam");
  await expireAttempts(user);
  const existing = await attempts().findOne({ user, quiz, mode, active: true });
  if (existing) return { ...view(existing), existing: true };
  let items = s.published,
    edition = s.edition,
    qs = items.questions,
    scope = "full";
  if (b.sourceAttemptId) {
    const src = await attempts().findOne({
      _id: id(b.sourceAttemptId),
      user,
      quiz,
      active: false,
    });
    requireThat(src?.wrong.length);
    items = src.items;
    edition = src.edition;
    qs = src.wrong.map((i) => items.questions[i]);
    scope = "retry";
  } else if (b.filter === "wrong" || b.filter === "new") {
    const seen = await db()
      .collection("history")
      .find({ user, quiz })
      .toArray();
    qs = qs.filter((q) =>
      b.filter === "wrong"
        ? seen.some((x) => x.q === q.id && x.wrong)
        : !seen.some((x) => x.q === q.id),
    );
    scope = "custom";
  }
  requireThat(qs.length, 422, "EMPTY");
  const total =
    b.count == null
      ? qs.length
      : z.number().int().min(1).max(qs.length).parse(b.count);
  if (total < qs.length) scope = "custom";
  if (b.shuffleQuestions) {
    const chosen = new Set(shuffle([...qs]).slice(0, total));
    const groups = new Map<string, typeof qs>();
    for (const q of qs)
      if (chosen.has(q)) {
        const k = q.context || "_" + q.id;
        groups.set(k, [...(groups.get(k) || []), q]);
      }
    qs = shuffle([...groups.values()]).flat();
  } else qs = qs.slice(0, total);
  const questions = qs.map((q) => {
    if (!b.shuffleOptions || q.locked || requiresLock(q)) return q;
    const keys = shuffle(q.options.map((_, i) => i));
    return {
      ...q,
      optionIds: keys.map((k) => q.optionIds?.[k] ?? "o" + k),
      options: keys.map((k) => q.options[k]),
      correct: q.correct.map((k) => keys.indexOf(k)),
      explanation: mapExplanation(q.explanation, keys),
    };
  });
  const contexts = Object.fromEntries(
    Object.entries(items.contexts).filter(([k]) =>
      questions.some((q) => q.context === k),
    ),
  );
  const _id = new ObjectId();
  const a = {
    _id,
    user,
    quiz,
    mode,
    active: true,
    paused: false,
    edition,
    deadline: minutes ? new Date(Date.now() + 60000 * minutes) : null,
    ...(typeof b.sourceAttemptId === "string"
      ? { sourceAttemptId: b.sourceAttemptId }
      : {}),
    items: { ...items, questions, contexts },
    position: 0,
    version: 1,
    answers: qs.map(() => []),
    checked: qs.map(() => false),
    score: 0,
    wrong: [],
    blank: 0,
    scope,
    updated: new Date(),
  };
  await attempts().insertOne(a);
  return view(a);
}
async function attempt(
  user: string,
  method: string,
  ref: string,
  action: string,
  b: Record<string, unknown>,
) {
  const a = await attempts().findOne({
    _id: id(ref),
    user,
    abandoned: { $ne: true },
  });
  requireThat(a, 404, "MISSING");
  await access(user, a.quiz);
  if (
    !a.active ||
    (method === "GET" && (!a.deadline || a.deadline > new Date()))
  )
    return view(a);
  if (a.deadline && a.deadline <= new Date()) return view(await finish(a));
  const signature =
    b.requestId === undefined
      ? undefined
      : digest(
          JSON.stringify([
            method,
            action,
            z.string().min(1).max(128).parse(b.requestId),
            b.version,
            b.questionKey,
            b.selectedKeys,
            b.position,
            b.confirm,
          ]),
        );
  if (signature && signature === a.lastWrite) return view(a);
  requireThat(a.version === b.version, 409, "CONFLICT");
  if (b.questionKey !== undefined)
    requireThat(
      b.questionKey === a.items.questions[a.position].id,
      409,
      "CONFLICT",
    );
  a.lastWrite = signature;
  if (action === "submit") {
    requireThat(
      b.confirm === true || a.answers.every((x) => x.length),
      422,
      "BLANK",
    );
    return view(await finish(a));
  }
  const version = a.version,
    previous = a.position;
  if (action === "abandon") {
    requireThat(b.confirm === true);
    a.active = false;
    a.abandoned = true;
  } else if (action === "pause" || action === "resume") {
    requireThat(a.mode === "practice");
    a.paused = action === "pause";
  } else {
    requireThat(!a.paused);
    const q = a.items.questions[previous];
    if (b.selectedKeys !== undefined) {
      const selected = z
        .array(
          z
            .number()
            .int()
            .min(0)
            .max(q.options.length - 1),
        )
        .parse(
          Array.isArray(b.selectedKeys)
            ? b.selectedKeys.map((k) =>
                typeof k === "string" ? q.optionIds?.indexOf(k) : k,
              )
            : b.selectedKeys,
        );
      requireThat(
        !a.checked[previous] &&
          new Set(selected).size === selected.length &&
          (q.correct.length > 1 || selected.length <= 1),
      );
      a.answers[previous] = selected;
    }
    if (action === "check") {
      requireThat(a.mode === "practice" && a.answers[previous].length);
      a.checked[previous] = true;
    } else requireThat(method === "PATCH" && !action);
    if (b.position !== undefined)
      a.position = z
        .number()
        .int()
        .min(0)
        .max(a.answers.length - 1)
        .parse(b.position);
  }
  a.version++;
  a.updated = new Date();
  await client().withSession((session) =>
    session.withTransaction(async () => {
      const ok = await attempts().replaceOne(
        {
          _id: a._id,
          active: true,
          version,
          ...(a.deadline ? { deadline: { $gt: new Date() } } : {}),
        },
        a,
        { session },
      );
      requireThat(ok.matchedCount, 409, "CONFLICT");
      if (action === "check") await record(a, [previous], session);
    }),
  );
  return a.abandoned ? { ok: true } : view(a);
}
async function library(user: string) {
  await expireAttempts(user);
  const grants = await grantsFor(user),
    targets = grants.map((g) => g.target);
  const sub = await subjects()
    .find({ $or: [{ owner: user }, { _id: { $in: targets.map(id) } }] })
    .toArray();
  const sheets = await quizzes()
    .find({
      $or: [
        { owner: user },
        { subject: { $in: targets } },
        { _id: { $in: targets.map(id) } },
      ],
    })
    .toArray();
  const profile = await db()
    .collection("user")
    .findOne(
      { _id: id(user) },
      { projection: { name: 1, interfaceLocale: 1 } },
    );
  const visible = sheets.filter((s) => rights(user, s, grants).take);
  const results = await attempts()
    .find({
      user,
      quiz: { $in: visible.map((x) => x._id.toString()) },
      abandoned: { $ne: true },
    })
    .project({ items: 0 })
    .sort({ updated: -1 })
    .toArray();
  return {
    profile: {
      displayName: profile?.name,
      interfaceLocale: profile?.interfaceLocale ?? "vi",
    },
    subjects: sub.map((x) => ({
      id: x._id.toString(),
      name: x.name,
      owner: x.owner === user,
      copy: grants.some(
        (g) =>
          g.target === x._id.toString() &&
          g.owner === x.owner &&
          g.right === "copy",
      ),
    })),
    quizzes: visible.map((s) => {
      const perm = rights(user, s, grants);
      return { ...summary(s, perm.edit), ...perm };
    }),
    attempts: results.map((x) => ({
      id: x._id,
      quiz: x.quiz,
      updated: x.updated,
      active: x.active,
      score: x.score,
      count: x.answers.length,
      answered: x.answers.filter((a: number[]) => a.length).length,
      mode: x.mode,
      scope: x.scope,
    })),
    locale: profile?.interfaceLocale,
  };
}
async function attachments(
  user: string,
  q: Quiz,
  allowed: string[] = [],
  ref: string,
  session?: ClientSession,
) {
  for (const value of Object.values(q.images)) {
    const ok = await assets().updateOne(
      {
        _id: id(value),
        $or: [
          { state: "attached" },
          { state: "ready", expires: { $gt: new Date() } },
        ],
        ...(allowed.includes(value) ? {} : { owner: user }),
      },
      { $set: { state: "attached" }, $addToSet: { refs: ref } },
      { session },
    );
    requireThat(ok.matchedCount, 422, "MISSING");
  }
}
export async function run(
  user: string,
  method: string,
  path: string,
  b: Record<string, unknown>,
) {
  const [resource, ref, action] = path.split("/");
  if (resource === "imports") {
    const previews = db().collection<{
      user: string;
      expires: Date;
      draftId?: string;
      signature?: string;
    }>("previews");
    if (ref === "validate") {
      const text = z.string().min(1).max(1000000).parse(b.text);
      const extra = z
        .string()
        .max(1000000)
        .parse(b.explanations ?? "");
      const warnings: string[] = [];
      let quiz: Quiz;
      try {
        quiz = schema.parse({
          ...parse(text, extra, warnings),
          images: b.images ?? {},
        });
      } catch (e) {
        throw new Problem(
          422,
          e instanceof Error && /^FORMAT \d+$/.test(e.message)
            ? e.message
            : "INVALID",
        );
      }
      const ids = [...new Set(Object.values(quiz.images))].map(id);
      if (ids.length)
        requireThat(
          ids.length <= 300 &&
            (await assets().countDocuments({
              _id: { $in: ids },
              owner: user,
              $or: [
                { state: "attached" },
                { state: "ready", expires: { $gt: new Date() } },
              ],
            })) === ids.length,
          422,
          "MISSING",
        );
      const flags = issues(quiz, quiz.images);
      const preview = await previews.insertOne({
        user,
        expires: new Date(Date.now() + 86400000),
      });
      return {
        previewId: preview.insertedId.toString(),
        quiz,
        issues: flags,
        warnings,
        count: quiz.questions.length,
        pending: flags.length,
      };
    }
    requireThat(action === "confirm");
    const subject = id(b.subject),
      draft = schema.parse(b);
    const signature = digest(
      JSON.stringify([name.parse(b.requestId), subject, draft]),
    );
    return client().withSession((session) =>
      session.withTransaction(async () => {
        const filter = { _id: id(ref), user, expires: { $gt: new Date() } };
        const preview = await previews.findOne(filter, { session });
        requireThat(preview, 404, "MISSING");
        if (preview.draftId) {
          requireThat(preview.signature === signature, 409, "CONFLICT");
          return {
            id: preview.draftId,
            draftId: preview.draftId,
            lockVersion: 1,
            baseRevision: 0,
          };
        }
        requireThat(
          await subjects().findOne({ _id: subject, owner: user }, { session }),
          403,
          "FORBIDDEN",
        );
        const _id = new ObjectId(),
          draftId = _id.toString();
        const claim = await previews.updateOne(
          filter,
          { $set: { draftId, signature } },
          { session },
        );
        requireThat(claim.modifiedCount, 409, "CONFLICT");
        await attachments(user, draft, [], draftId, session);
        await quizzes().insertOne(
          {
            _id,
            owner: user,
            subject: subject.toString(),
            draft,
            title: draft.title,
            key: key(draft.title),
            version: 1,
            edition: 0,
          },
          { session },
        );
        return { id: draftId, draftId, lockVersion: 1, baseRevision: 0 };
      }),
    );
  }
  if (resource === "me") {
    if (method === "PATCH") {
      const { displayName, ...fields } = z
        .object({
          interfaceLocale: z.enum(["vi", "en"]).optional(),
          name: name.optional(),
          displayName: name.optional(),
        })
        .strict()
        .parse(b);
      await db()
        .collection("user")
        .updateOne(
          { _id: id(user) },
          {
            $set: { ...fields, ...(displayName ? { name: displayName } : {}) },
          },
        );
    }
    return library(user);
  }
  if (resource === "subjects" && !ref) {
    if (method === "GET") return library(user);
    const title = name.parse(b.name);
    const result = await subjects().insertOne({
      owner: user,
      name: title,
      key: key(title),
    });
    return { id: result.insertedId.toString() };
  }
  if (resource === "subjects" && action === "quizzes") {
    if (method === "GET") {
      const data = await library(user);
      requireThat(
        data.subjects.some((s) => s.id === ref),
        403,
        "FORBIDDEN",
      );
      return data.quizzes.filter((s) => s.subject === ref);
    }
    requireThat(
      await subjects().findOne({ _id: id(ref), owner: user }),
      403,
      "FORBIDDEN",
    );
    const draft = schema.parse(b),
      _id = new ObjectId();

    const s = {
      _id,
      owner: user,
      subject: ref,
      title: draft.title,
      key: key(draft.title),
      draft,
      version: 1,
      edition: 0,
    };
    await client().withSession((session) =>
      session.withTransaction(async () => {
        await attachments(user, draft, [], _id.toString(), session);
        await quizzes().insertOne(s, { session });
      }),
    );
    return summary(s, true);
  }
  if (resource === "quizzes") {
    const s = await access(user, ref, "edit");
    const versions = (sheet: Sheet) => ({
      lockVersion: sheet.version,
      baseRevision: sheet.edition,
    });
    if (method === "GET")
      return { ...s.draft, id: ref, owner: s.owner === user, ...versions(s) };
    if (b.override !== undefined)
      requireThat(s.owner === user && action === "draft", 403, "FORBIDDEN");
    const expected =
      b.override === undefined
        ? b
        : z
            .object({
              lockVersion: z.number().int(),
              baseRevision: z.number().int(),
            })
            .parse(b.override);
    if (
      s.version !== expected.lockVersion ||
      s.edition !== expected.baseRevision
    )
      throw new Problem(409, "CONFLICT", versions(s));
    const draft = action === "draft" ? schema.parse(b) : s.draft;
    requireThat(["draft", "publish"].includes(action));
    if (action === "publish")
      requireThat(
        draft.questions.length && !issues(draft, draft.images).length,
      );
    return client().withSession((session) =>
      session.withTransaction(async () => {
        const result = await quizzes().findOneAndUpdate(
          { _id: s._id, version: s.version, edition: s.edition },
          {
            $set: {
              draft,
              title: draft.title,
              key: key(draft.title),
              ...(action === "publish" ? { published: draft } : {}),
            },
            $inc: { version: 1, edition: action === "publish" ? 1 : 0 },
          },
          { returnDocument: "after", session },
        );
        if (!result)
          throw new Problem(
            409,
            "CONFLICT",
            versions(await access(user, ref, "edit")),
          );
        await attachments(
          user,
          draft,
          Object.values(s.draft.images),
          ref,
          session,
        );
        if (action === "publish") {
          const revision = await db().collection("revisions").insertOne(
            {
              quiz: ref,
              edition: result.edition,
              content: draft,
              editor: user,
              created: new Date(),
            },
            { session },
          );
          return {
            ...summary(result, true),
            revisionId: revision.insertedId.toString(),
          };
        }
        const affected = draft.questions
          .filter((item) => {
            const old = s.draft.questions.find((v) => v.id === item.id);
            return (
              !old ||
              JSON.stringify(old) !== JSON.stringify(item) ||
              (item.context &&
                draft.contexts[item.context] !== s.draft.contexts[item.context])
            );
          })
          .map((item) => item.id);
        return {
          ...summary(result, true),
          affected: [
            ...affected,
            ...s.draft.questions
              .filter((v) => !draft.questions.some((x) => x.id === v.id))
              .map((v) => v.id),
          ],
        };
      }),
    );
  }
  if (resource === "attempts")
    return ref ? attempt(user, method, ref, action, b) : start(user, b);
  if (resource === "grants") {
    if (ref) {
      const filter = { _id: id(ref), owner: user };
      requireThat(await sharing().findOne(filter), 404, "MISSING");
      if (method === "DELETE") await sharing().deleteOne(filter);
      else if (method === "PATCH")
        await sharing().updateOne(filter, {
          $set: { right: z.enum(["take", "edit", "copy"]).parse(b.right) },
        });
      else throw new Problem(422, "INVALID");
      return { ok: true };
    }
    if (method === "GET")
      return sharing()
        .find({ owner: user })
        .project({ digest: 0, recipients: 0 })
        .toArray();
    const target = name.parse(b.target),
      right = z.enum(["take", "copy", "edit"]).parse(b.right);
    requireThat(
      await quizzes().findOne({
        owner: user,
        published: { $exists: true },
        $or: [{ subject: target }, { _id: id(target) }],
      }),
      403,
      "FORBIDDEN",
    );
    const recipient = b.email ? key(name.parse(b.email)) : "";
    const targetUser = recipient
      ? await db()
          .collection("user")
          .findOne({
            $or: [
              { email: recipient, emailVerified: true },
              { username: recipient },
            ],
          })
      : null;
    requireThat(!recipient || targetUser, 404, "MISSING");
    const token = randomBytes(32).toString("hex");
    const result = await sharing().insertOne({
      target,
      right,
      owner: user,
      ...(targetUser
        ? { email: recipient, recipients: [targetUser._id.toString()] }
        : { digest: digest(token), recipients: [] }),
    });
    return {
      id: result.insertedId.toString(),
      token: targetUser ? null : token,
    };
  }
  if ((resource === "shares" && ref === "resolve") || resource === "library") {
    const g = await sharing().findOneAndUpdate(
      { digest: digest(name.parse(b.token)) },
      { $addToSet: { recipients: user } },
    );
    requireThat(g, 404, "MISSING");
    return { target: g.target, right: g.right };
  }
  if (resource === "duplicates") {
    const target = name.parse(b.target ?? b.targetId);
    const whole = b.kind === "subject";
    return client().withSession((session) =>
      session.withTransaction(async () => {
        const subject = whole
          ? new ObjectId()
          : id(b.subject ?? b.destinationId);
        let sources: (Sheet & { _id: ObjectId })[];
        if (whole) {
          const src = await subjects().findOne(
            { _id: id(target) },
            { session },
          );
          requireThat(
            src &&
              (src.owner === user ||
                (await sharing().findOne(
                  { target, owner: src.owner, recipients: user, right: "copy" },
                  { session },
                ))),
            403,
            "FORBIDDEN",
          );
          const title = name.parse(b.title);
          sources = await quizzes()
            .find(
              {
                owner: src.owner,
                subject: target,
                published: { $exists: true },
              },
              { session },
            )
            .toArray();
          requireThat(sources.length, 422, "EMPTY");
          await subjects().insertOne(
            { _id: subject, owner: user, name: title, key: key(title) },
            { session },
          );
        } else {
          requireThat(
            await subjects().findOne(
              { _id: subject, owner: user },
              { session },
            ),
            403,
            "FORBIDDEN",
          );
          sources = [await access(user, target, "copy")];
        }
        let result = subject;
        for (const source of sources) {
          requireThat(source.published);
          const title = name.parse(
            whole ? source.published.title : b.title || source.published.title,
          );
          const draft = { ...source.published, title },
            _id = new ObjectId();
          await attachments(
            user,
            draft,
            Object.values(draft.images),
            _id.toString(),
            session,
          );
          await quizzes().insertOne(
            {
              _id,
              owner: user,
              subject: subject.toString(),
              title,
              key: key(title),
              draft,
              published: draft,
              version: 1,
              edition: 1,
            },
            { session },
          );
          await db().collection("revisions").insertOne(
            {
              quiz: _id.toString(),
              edition: 1,
              content: draft,
              editor: user,
              created: new Date(),
            },
            { session },
          );
          if (!whole) result = _id;
        }
        return { id: result.toString(), count: sources.length };
      }),
    );
  }
  throw new Problem(404, "MISSING");
}
export async function canSeeImage(user: string, assetId: string) {
  const item = await assets().findOne({ _id: id(assetId), state: "attached" });
  if (!item) return false;
  for (const ref of item.refs) {
    const s = await quizzes().findOne({ _id: id(ref) });
    if (!s) continue;
    const perm = rights(user, s, await grantsFor(user));
    if (
      perm.take &&
      (Object.values(s.published?.images || {}).includes(assetId) ||
        (perm.edit && Object.values(s.draft.images).includes(assetId)))
    )
      return true;
    if (
      perm.take &&
      (await attempts().findOne({
        user,
        quiz: ref,
        $expr: {
          $in: [
            assetId,
            {
              $map: {
                input: { $objectToArray: "$items.images" },
                as: "entry",
                in: "$$entry.v",
              },
            },
          ],
        },
      }))
    )
      return true;
  }
  return false;
}
