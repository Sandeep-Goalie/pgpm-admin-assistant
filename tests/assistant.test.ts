import { it, expect } from "vitest";
import testset from "./assistant-testset.json";
import { answer } from "../src/assistant/retrieve";
import { students } from "../src/lib/data";
it("answers the test set with the expected source or correct handoff", () => {
  let supported = 0,
    handoffs = 0;
  const inside = testset.filter((t) => !t.handoff),
    outside = testset.filter((t) => t.handoff);
  for (const t of testset) {
    const result = answer(t.q, students[0].id);
    expect(result.source).toBeTruthy();
    if (t.handoff) {
      expect(result.handoff, t.q).toBe(true);
      handoffs += Number(result.handoff);
    } else {
      expect(result.article?.id, t.q).toBe(t.source);
      expect(result.handoff).toBe(false);
      supported += Number(result.article?.id === t.source);
    }
  }
  console.log(
    `Source-supported answer rate: ${supported}/${inside.length}; correct handoff rate: ${handoffs}/${outside.length}. Engineering test set only, not pilot results.`,
  );
});
it("hands off an unrelated question and provides data rather than a cause for a personal attendance question", () => {
  expect(answer("Purple giraffes dance politely", students[0].id).handoff).toBe(
    true,
  );
  const result = answer(
    "Why is my Business Analytics attendance low?",
    students[2].id,
  );
  expect(result.text).toContain("8 of 16");
  expect(result.text).toContain("cause is not established");
  expect(result.text).not.toContain("you were present");
});
