import { z } from "zod";
export const question = z
  .object({
    id: z.string().regex(/^[\w-]{1,90}$/),
    stem: z.string(),
    optionIds: z
      .array(z.string().regex(/^[\w-]{1,90}$/))
      .max(60)
      .optional(),
    options: z.array(z.string()).max(60),
    correct: z.array(z.number().int().nonnegative()),
    suggested: z.array(z.number().int()).optional(),
    locked: z.boolean().default(false),
    context: z
      .string()
      .regex(/^C\d+$/)
      .optional(),
    explanation: z.string().optional(),
  })
  .refine(
    (v) =>
      !v.optionIds ||
      (v.optionIds.length === v.options.length &&
        new Set(v.optionIds).size === v.options.length),
  )
  .transform((v) => ({
    ...v,
    optionIds: v.optionIds ?? v.options.map((_, i) => "o" + i),
  }));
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
export type Question = z.input<typeof question>;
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
export function parse(raw: string, extra = "", warnings: string[] = []): Quiz {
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
  const chunks = extra.replace(/^\uFEFF/, "").split(/^##[ \t]+/gm);
  if (
    extra.trim() &&
    (chunks[0].trim() !== "# Giải thích" || chunks.length === 1)
  )
    warnings.push("giai-thich.md");
  else
    for (const chunk of chunks.slice(1)) {
      const [title, ...body] = chunk.split(/\r?\n/);
      const match = /^Câu (\d+)$/.exec(title.trim());
      if (!match) {
        warnings.push(title.slice(0, 60) || "?");
        continue;
      }
      const n = Number(match[1]);
      exp.set(n, exp.has(n) ? "" : body.join("\n").trim());
    }
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i],
      s = line.trim();
    if (!fence)
      for (const image of line.matchAll(/!\[[^\]]*\]\(([^)]*)\)/g))
        if (
          !/^images\/[\w.-]+\.(png|jpe?g)$/i.test(image[1]) ||
          image[1].includes("..")
        )
          throw error(i + 1);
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
  for (const [n, value] of exp)
    if (!value || n < 1 || n > questions.length) warnings.push(String(n));
  for (const item of questions) {
    item.stem = item.stem.trim();
    item.locked ||= requiresLock(item);
  }
  return schema.parse({ title: lines[0].slice(2), questions, contexts });
}

// Preserve citations and the original publication. Keys are original indices in display order.
const reference =
  /((?:[Đđ]áp án|[Pp]hương án|[Oo]ption|[Cc]hoice)[ \t]+)([A-Z])(?![\p{L}\d])/gu;
const citation = /^\s*(?:Nguồn|Source):/iu;
export function requiresLock(q: Question) {
  if (q.locked || sensitive([q.stem, ...q.options].join(" "))) return true;
  return (q.explanation || "").split("\n").some((line) => {
    if (citation.test(line)) return false;
    const rest = line.replace(reference, (text, _, letter: string) =>
      letter.charCodeAt(0) - 65 < q.options.length ? "" : text,
    );
    return sensitive(rest) || /(?:^|[^\p{L}\d])[A-Z](?![\p{L}\d])/u.test(rest);
  });
}
export function mapExplanation(value: string | undefined, keys: number[]) {
  return value
    ?.split("\n")
    .map((line) =>
      citation.test(line)
        ? line
        : line.replace(reference, (original, prefix, letter: string) => {
            const i = keys.indexOf(letter.charCodeAt(0) - 65);
            return i < 0 ? original : prefix + String.fromCharCode(i + 65);
          }),
    )
    .join("\n");
}
export function moveOption(q: Question, index: number, delta: number) {
  const order = q.options.map((_, i) => i);
  if (delta === 0) order.splice(index, 1);
  else if (order[index + delta] !== undefined)
    [order[index], order[index + delta]] = [order[index + delta], order[index]];
  const remap = (a: number[]) =>
    a.map((k) => order.indexOf(k)).filter((k) => k >= 0);
  const ids = q.optionIds ?? q.options.map((_, i) => "o" + i);
  return {
    ...q,
    options: order.map((k) => q.options[k]),
    optionIds: order.map((k) => ids[k]),
    correct: remap(q.correct),
    suggested: q.suggested && remap(q.suggested),
    explanation: mapExplanation(q.explanation, order),
  };
}
