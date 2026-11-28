import { describe, expect, it } from "vitest";
import { getQuestionsForLab, getQuestionsForModule, groupLabsByModule, saaLabs, saaQuestions, scoreQuestions } from "./saa-data";

describe("SAA learning links", () => {
  it("connects every sample lab to its intended questions", () => {
    for (const lab of saaLabs) {
      expect(getQuestionsForLab(lab.id)).toHaveLength(lab.relatedQuestionIds.length);
    }
  });

  it("scores only questions answered correctly", () => {
    const questions = getQuestionsForLab("multi-az-web");
    const result = scoreQuestions(questions, { "q-ha-1": "b", "q-ha-2": "a" });

    expect(result).toEqual({ correct: 1, total: 2, percentage: 50 });
  });

  it("returns an empty set for an unknown lab", () => {
    expect(getQuestionsForLab("missing")).toEqual([]);
  });

  it("groups the community Kinesis lab by its track and module with derived questions", () => {
    const group = groupLabsByModule(saaLabs).find((item) => item.moduleCode === "01-kinesis");
    const lab = group?.labs[0];
    const relatedQuestions = lab ? getQuestionsForLab(lab.id) : [];

    expect(group?.trackName).toBe("Analytics & Streaming");
    expect(group?.moduleName).toBe("Amazon Kinesis Data Streams");
    expect(relatedQuestions).toHaveLength(6);
    expect(relatedQuestions.every((question) => question.origin === "lab-derived")).toBe(true);
    expect(relatedQuestions.every((question) => saaQuestions.includes(question))).toBe(true);
    expect(getQuestionsForModule("01-kinesis")).toEqual(relatedQuestions);
  });

  it("returns no questions for a module without linked labs", () => {
    expect(getQuestionsForModule("missing-module")).toEqual([]);
  });
});
