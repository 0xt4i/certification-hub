import { describe, expect, it } from "vitest";
import { saaCertificationId } from "../certifications/catalog";
import { getLearningContent } from "./content-registry";
import { saaLabs, saaQuestions } from "./saa-data";
import { saaTheoryModules } from "./saa-theory";

describe("getLearningContent", () => {
  it("returns the existing SAA learning content", () => {
    expect(getLearningContent(saaCertificationId)).toEqual({
      labs: saaLabs,
      questions: saaQuestions,
      modules: saaTheoryModules,
    });
  });

  it.each(["custom-certification", "constructor", "__proto__"])("returns an empty workspace for unseeded certification %s", (id) => {
    expect(getLearningContent(id)).toEqual({
      labs: [],
      questions: [],
      modules: [],
    });
  });
});
