import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { saaCertificationId } from "../certifications/catalog";
import { getLearningDocumentTarget, getLearningDocumentUrl, learningAssetRoot, mergeTheoryModules } from "./content-registry";
import { groupModuleLessons } from "./domain";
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

  it("keeps authored theory in the vault and sends its legacy links to the lab journal", () => {
    const directory = new URL("../../../content/aws-saa-c03/theory/", import.meta.url);
    for (const theoryModule of saaTheoryModules) {
      const groups = groupModuleLessons(theoryModule);
      expect(groups.map(({ id, title }) => ({ id, title }))).toEqual(theoryModule.topics);
      expect(groups.flatMap(({ lessons }) => lessons)).toEqual(theoryModule.lessons);
      for (const group of groups) {
        const topicPath = `${theoryModule.id}/${group.id}/`;
        const topicDirectory = new URL(topicPath, directory);
        expect(readdirSync(topicDirectory).filter((file) => !file.startsWith("_")).sort()).toEqual(group.lessons.map(({ id }) => `${id}.md`).sort());
        for (const { id, relatedLabIds } of group.lessons) {
          const file = readFileSync(new URL(`${id}.md`, topicDirectory), "utf8");
          expect(file).toContain(id === "secure-iam" ? "```check-yourself" : "## Tự kiểm tra");
          expect(file).toContain("https://github.com/vntechies/aws-saa-c03/blob/");
          expect(getLearningDocumentUrl(saaCertificationId, "theory", id)).toBeUndefined();
          expect(getLearningDocumentTarget(`${learningAssetRoot}aws-saa-c03/theory/${topicPath}${id}.md`)).toEqual({
            certificationId: saaCertificationId, section: "labs", itemId: relatedLabIds[0],
          });
          expect(getLearningDocumentUrl("custom-certification", "theory", id)).toBeUndefined();
        }
      }
    }
    expect(getLearningDocumentUrl(saaCertificationId, "theory", "custom-lesson")).toBeUndefined();
  });

  it("uses fresh published metadata alongside personal lessons from older backups", () => {
    const [theoryModule] = saaTheoryModules;
    const [lesson] = theoryModule.lessons;
    const { topicId, ...flatLesson } = lesson;
    expect(topicId).toBeDefined();
    const custom = { ...flatLesson, id: "my-personal-lesson" };
    const old = { id: theoryModule.id, title: "Old module title", summary: "", lessons: [{ ...flatLesson, title: "Old lesson title" }, custom] };
    const merged = mergeTheoryModules([theoryModule], [old]);
    expect(merged).toEqual([{ ...theoryModule, lessons: [...theoryModule.lessons, custom] }]);
    expect(groupModuleLessons(merged[0]).at(-1)).toEqual({ id: "", title: "Bài khác", lessons: [custom] });
  });
});
