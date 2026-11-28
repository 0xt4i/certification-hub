import { describe, expect, it } from "vitest";
import { parseStudyPlan, studyPlanKey, studyTaskInputSchema } from "./study-plan";

describe("certification-scoped study plans", () => {
  it("stores and reads complete records in a certification-specific setting", () => {
    const task = { id: "0fa38a5d-c251-4b38-9c39-bdfc79acb0ab", title: "Ôn bài", date: "2026-12-01", done: true };
    expect(studyPlanKey("certification-a")).not.toBe(studyPlanKey("certification-b"));
    expect(parseStudyPlan(JSON.stringify([task]))).toEqual([task]);
    expect(parseStudyPlan(undefined)).toEqual([]);
  });

  it("rejects invalid dates and malformed records restored from a backup", () => {
    expect(studyTaskInputSchema.safeParse({ title: "Ôn bài", date: "2026-02-30" }).success).toBe(false);
    expect(() => parseStudyPlan('[{"date":"2026-12-01"}]')).toThrow();
  });
});
