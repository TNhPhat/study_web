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
