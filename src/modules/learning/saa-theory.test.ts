import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { saaCertificationId } from "../certifications/catalog";
import { getLessonContentUrl } from "./content-registry";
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

  it("publishes authored content for every built-in lesson and scopes it to SAA-C03", () => {
    const directory = new URL("../../../public/learning/aws-saa-c03/", import.meta.url);
    const lessonIds = saaTheoryModules.flatMap((module) => module.lessons.map((lesson) => lesson.id));
    expect(readdirSync(directory).sort()).toEqual(lessonIds.map((id) => `${id}.md`).sort());
    for (const id of lessonIds) {
      const file = readFileSync(new URL(`${id}.md`, directory), "utf8");
      expect(file).toContain("## Tự kiểm tra");
      expect(file).toContain("https://github.com/vntechies/aws-saa-c03/blob/");
      expect(getLessonContentUrl(saaCertificationId, id)).toMatch(new RegExp(`/learning/aws-saa-c03/${id}\\.md$`));
      expect(getLessonContentUrl("custom-certification", id)).toBeUndefined();
    }
    expect(getLessonContentUrl(saaCertificationId, "custom-lesson")).toBeUndefined();
  });
});
