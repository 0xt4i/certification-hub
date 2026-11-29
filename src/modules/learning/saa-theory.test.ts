import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { saaCertificationId } from "../certifications/catalog";
import { getLearningDocumentTarget, getLearningDocumentUrl, mergeTheoryModules } from "./content-registry";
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
    const directory = new URL("../../../public/learning/aws-saa-c03/theory/", import.meta.url);
    for (const theoryModule of saaTheoryModules) {
      const moduleDirectory = new URL(`${theoryModule.id}/`, directory);
      expect(readdirSync(moduleDirectory).sort()).toEqual(theoryModule.lessons.map(({ id }) => `${id}.md`).sort());
      for (const { id } of theoryModule.lessons) {
        const file = readFileSync(new URL(`${id}.md`, moduleDirectory), "utf8");
        expect(file).toContain("## Tự kiểm tra");
        expect(file).toContain("https://github.com/vntechies/aws-saa-c03/blob/");
        const url = getLearningDocumentUrl(saaCertificationId, "theory", id)!;
        expect(url).toMatch(new RegExp(`/learning/aws-saa-c03/theory/${theoryModule.id}/${id}\\.md$`));
        expect(getLearningDocumentTarget(url)).toEqual({ certificationId: saaCertificationId, section: "theory", itemId: id });
        expect(getLearningDocumentUrl("custom-certification", "theory", id)).toBeUndefined();
      }
    }
    expect(getLearningDocumentUrl(saaCertificationId, "theory", "custom-lesson")).toBeUndefined();
  });

  it("uses fresh published metadata alongside personal lessons from older backups", () => {
    const [theoryModule] = saaTheoryModules;
    const [lesson] = theoryModule.lessons;
    const custom = { ...lesson, id: "my-personal-lesson" };
    const old = { ...theoryModule, title: "Old module title", lessons: [{ ...lesson, title: "Old lesson title" }, custom] };
    expect(mergeTheoryModules([theoryModule], [old])).toEqual([{ ...theoryModule, lessons: [...theoryModule.lessons, custom] }]);
  });
});
