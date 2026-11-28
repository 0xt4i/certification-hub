import { describe, expect, it } from "vitest";
import { saaLabs } from "./saa-data";
import { saaTheoryModules } from "./saa-theory";

describe("SAA theory outline", () => {
  it("uses unique lesson IDs and only links lessons to existing labs", () => {
    const lessonIds = saaTheoryModules.flatMap((module) => module.lessons.map((lesson) => lesson.id));
    const labIds = new Set(saaLabs.map((lab) => lab.id));

    expect(new Set(lessonIds).size).toBe(lessonIds.length);
    for (const lesson of saaTheoryModules.flatMap((module) => module.lessons)) {
      expect(lesson.durationMinutes).toBeGreaterThan(0);
      expect(lesson.relatedLabIds.every((labId) => labIds.has(labId))).toBe(true);
    }
  });
});
