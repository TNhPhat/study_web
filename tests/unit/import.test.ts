import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { parse, issues } from "../../src/features/imports/parser";
it("keeps shared context, locks and pending AI markers", () => {
  const q = parse(
    readFileSync("specs/001-practice-quizzes/de-context.md", "utf8"),
  );
  expect(q.questions.map((x) => x.context)).toEqual(["C01", "C01", undefined]);
  expect(issues(q, {})).toHaveLength(2);
  const ai = parse(
    "# Demo\n## Câu 1\n@shuffleOptions: false\n{{AI|p.1|fragment}}\n- [?] a\n- [ ] b",
  );
  expect(ai.questions[0].locked).toBe(true);
  expect(issues(ai, {})).toHaveLength(1);
  expect(() => parse("# a\n## Câu 2\nwrong")).toThrow();
});
it("skips duplicate, empty and unmatched explanations without shifting sources", () => {
  const raw = readFileSync("specs/001-practice-quizzes/de-context.md", "utf8");
  const warnings: string[] = [];
  const quiz = parse(
    raw,
    "# Giải thích\n## Câu 1\none\n## Câu 1\nagain\n## Câu 2\nAnswer\nNguồn: Book\n## Câu 3\n\n## Câu 8\nextra",
    warnings,
  );
  expect(quiz.questions.map((q) => q.explanation)).toEqual([
    "",
    "Answer\nNguồn: Book",
    "",
  ]);
  expect(warnings.sort()).toEqual(["1", "3", "8"]);
  expect(() =>
    parse(raw.replace("images/context-01.png", "https://example.org/x.png")),
  ).toThrow();
});
it("remaps clear option references without changing sources and locks ambiguous ones", async () => {
  const { mapExplanation, requiresLock } =
    await import("../../src/features/imports/parser");
  const item = parse(
    "# Quiz\n## Câu 1\nQ\n- [x] One\n- [ ] Two",
    "# Giải thích\n## Câu 1\nĐáp án A đúng.\nNguồn: Option A",
  ).questions[0];
  expect(requiresLock(item)).toBe(false);
  expect(mapExplanation(item.explanation, [1, 0])).toBe(
    "Đáp án B đúng.\nNguồn: Option A",
  );
  expect(requiresLock({ ...item, explanation: "A và B" })).toBe(true);
  expect(requiresLock({ ...item, explanation: "B is incorrect" })).toBe(true);
});
it("preserves option identity and explanation on editor moves", async () => {
  const { moveOption } = await import("../../src/features/imports/parser");
  const q = parse(
    "# Test\n## Câu 1\nQuestion\n- [x] One\n- [ ] Two",
    "# Giải thích\n## Câu 1\nOption A",
  ).questions[0];
  const next = moveOption(q, 0, 1);
  expect(next.correct).toEqual([1]);
  expect(next.optionIds?.[1]).toBeTruthy();
  expect(next.optionIds?.[1]).toBe(q.optionIds?.[0]);
  expect(next.explanation).toBe("Option B");
});
