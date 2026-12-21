import { z } from "zod";
export const question = z.object({
  id: z.string().regex(/^[\w-]{1,90}$/),
  stem: z.string(),
  options: z.array(z.string()).max(60),
  correct: z.array(z.number().int().nonnegative()),
  suggested: z.array(z.number().int()).optional(),
  locked: z.boolean().default(false),
  context: z
    .string()
    .regex(/^C\d+$/)
    .optional(),
  explanation: z.string().optional(),
});
export const schema = z
  .object({
    title: z.string().trim().min(1).max(180),
    contexts: z.record(z.string().regex(/^C\d+$/), z.string()),
    questions: z.array(question).max(1000),
    images: z
      .record(
        z.string().regex(/^images\/[\w.-]+\.(png|jpg|jpeg)$/i),
        z.string().regex(/^[a-f0-9]{24}$/),
      )
      .default({}),
  })
  .refine(
    (q) => new Set(q.questions.map((v) => v.id)).size === q.questions.length,
  );
export type Quiz = z.infer<typeof schema>;
export type Question = Quiz["questions"][number];
export const sensitive = (s: string) =>
  /\b(?:both|either) [A-Z] (and|or) [A-Z]|[A-Z] (?:và|hoặc) [A-Z]\b|đáp án trên|phương án trên|(?:all|none) of the above|(?:option|choice|đáp án|phương án)\s+[A-Z]\b/i.test(
    s,
  );
export function issues(q: Quiz, images: Record<string, unknown>) {
  return q.questions.flatMap((v, index) => {
    const text = [
      v.stem,
      ...v.options,
      v.context ? q.contexts[v.context] : "",
    ].join("\n");
    const flags: string[] = [];
    if (
      !v.stem.trim() ||
      v.options.length < 2 ||
      v.options.some((s) => !s.trim()) ||
      new Set(v.options.map((s) => s.trim().toLowerCase())).size !==
        v.options.length
    )
      flags.push("content");
    if (
      !v.correct.length ||
      v.correct.some((k) => !v.options[k]) ||
      new Set(v.correct).size !== v.correct.length ||
      v.suggested?.length
    )
      flags.push("key");
    if (/\{\{AI|\[CẦN KIỂM TRA\]/i.test(text)) flags.push("review");
    if (v.context && !q.contexts[v.context]?.trim()) flags.push("context");
    for (const match of text.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g))
      if (!Object.hasOwn(images, match[1])) flags.push(match[1]);
    return flags.length ? [{ index, flags }] : [];
  });
}
export function parse(raw: string, extra = ""): Quiz {
  const lines = raw
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r?\n/);
  const error = (n: number) => Error("FORMAT " + n);
  if (!/^#\s+\S/.test(lines[0])) throw error(1);
  const contexts: Record<string, string> = {},
    questions: Question[] = [];
  let block = "",
    fence = false,
    v: Question | undefined,
    order = false;
  const exp = new Map<number, string>();
  const chunks = extra.split(/^## Câu (\d+)\s*$/gm);
  if (chunks[0].trim() === "# Giải thích")
    for (let i = 1; i < chunks.length; i += 2) {
      const n = Number(chunks[i]);
      exp.set(n, exp.has(n) ? "" : chunks[i + 1].trim());
    }
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i],
      s = line.trim();
    if (s.startsWith("```")) fence = !fence;
    if (!fence) {
      if (!s) continue;
      if (s.startsWith("## Context ")) {
        const id = s.slice(11);
        if (v || !/^C\d+$/.test(id) || Object.hasOwn(contexts, id))
          throw error(i + 1);
        block = id;
        contexts[id] = "";
        continue;
      }
      if (s.startsWith("## ")) {
        const n = questions.length + 1;
        if (s !== "## Câu " + n) throw error(i + 1);
        v = {
          id: "q" + n,
          stem: "",
          options: [],
          correct: [],
          locked: false,
          explanation: exp.get(n) || "",
        };
        questions.push(v);
        block = "";
        order = false;
        continue;
      }
      if (v) {
        if (s.startsWith("@context:")) {
          if (
            v.context ||
            v.stem ||
            order ||
            v.options.length ||
            !/^@context: C\d+$/.test(s)
          )
            throw error(i + 1);
          v.context = s.slice(10);
          continue;
        }
        if (s.startsWith("@shuffleOptions")) {
          if (
            order ||
            v.stem ||
            v.options.length ||
            s !== "@shuffleOptions: false"
          )
            throw error(i + 1);
          v.locked = order = true;
          continue;
        }
        const m = s.match(/^- \[([ x?])\]\s*(.*)$/);
        if (m) {
          if (m[1] === "x") v.correct.push(v.options.length);
          if (m[1] === "?") (v.suggested ??= []).push(v.options.length);
          v.options.push(m[2]);
          continue;
        }
        if (v.options.length || s.startsWith("- [")) throw error(i + 1);
      }
    }
    if (block) contexts[block] += line + "\n";
    else if (v) v.stem += line + "\n";
    else throw error(i + 1);
  }
  if (fence || !questions.length) throw error(lines.length);
  for (const item of questions) {
    item.stem = item.stem.trim();
    item.locked ||= sensitive(
      [item.stem, ...item.options, item.explanation].join(" "),
    );
  }
  return schema.parse({ title: lines[0].slice(2), questions, contexts });
}
