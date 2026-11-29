import { describe, expect, it } from "vitest";
import { claudeArchitectCertificationId, claudeDeveloperCertificationId, saaCertificationId } from "../certifications/catalog";
import { getLearningContent } from "./content-registry";
import { randomizeQuestions, restoreExamQuestions } from "./quiz-session";
import { saaLabs, scoreQuestions } from "./saa-data";
import { saaTheoryModules } from "./saa-theory";

describe("getLearningContent", () => {
  it("returns SAA labs, lessons and assessment settings for the separately loaded question bank", () => {
    expect(getLearningContent(saaCertificationId)).toEqual({
      labs: saaLabs,
      questions: [],
      modules: saaTheoryModules,
      assessment: { examSize: 65, durationSeconds: 7800, shuffleOptions: true, studyModes: true },
    });
  });

  it.each(["custom-certification", "constructor", "__proto__"])("returns an empty workspace for unseeded certification %s", (id) => {
    expect(getLearningContent(id)).toEqual({
      labs: [],
      questions: [],
      modules: [],
    });
  });

  it("samples 53 distinct Claude questions and preserves the answer key after shuffling", () => {
    const { questions, assessment } = getLearningContent(claudeDeveloperCertificationId);
    const original = JSON.stringify(questions);
    expect(questions).toHaveLength(95);
    expect(new Set(questions.map(({ id }) => id)).size).toBe(95);
    expect(new Set(questions.map(({ domain }) => domain)).size).toBe(6);
    expect(questions.every(({ domain }) => domain !== "CCDV-F")).toBe(true);
    for (const question of questions) {
      expect(question.options).toHaveLength(4);
      expect(new Set(question.options.map(({ id }) => id)).size).toBe(4);
      expect(question.options.some(({ id }) => id === question.correctOptionId)).toBe(true);
    }

    const exam = randomizeQuestions(questions, { limit: assessment?.examSize, random: () => 0 });
    expect(exam).toHaveLength(53);
    expect(new Set(exam.map(({ id }) => id)).size).toBe(53);
    expect(exam[0].id).not.toBe(questions[0].id);
    for (const question of exam) {
      const source = questions.find(({ id }) => id === question.id);
      expect(question.options).not.toEqual(source?.options);
      expect(question.options).toEqual(expect.arrayContaining(source?.options ?? []));
      expect(question.correctOptionId).toBe(source?.correctOptionId);
    }
    expect(scoreQuestions(exam, Object.fromEntries(exam.map(({ id, correctOptionId }) => [id, correctOptionId]))))
      .toEqual({ correct: 53, total: 53, percentage: 100 });
    const review = {
      questions: exam.map(({ id, options }) => ({ id, optionIds: options.map((option) => option.id) })),
      answers: {},
      flaggedIds: [],
    };
    expect(restoreExamQuestions(questions, review)).toEqual(exam);
    expect(restoreExamQuestions(questions, { ...review, questions: [{ id: exam[0].id, optionIds: ["invalid"] }] })).toBeUndefined();
    expect(JSON.stringify(questions)).toBe(original);
  });

  it("keeps all CCAR-F topics and option explanations attached after shuffling", () => {
    const { questions, assessment } = getLearningContent(claudeArchitectCertificationId);
    expect(questions).toHaveLength(166);
    expect(new Set(questions.map(({ id }) => id)).size).toBe(166);
    expect(new Set(questions.map(({ domain }) => domain)).size).toBe(8);
    expect(questions.filter(({ options }) => options.length === 3).map(({ id }) => id)).toEqual(["ccar-f-141"]);
    expect(assessment?.examSize).toBe(53);
    expect(assessment?.examSizes).toEqual([15, 30, 53, 60, 166]);
    const shuffled = randomizeQuestions(questions, { random: () => 0 });
    expect(shuffled).toHaveLength(166);
    for (const { id, options, correctOptionId, explanation } of shuffled) {
      const original = questions.find((question) => question.id === id)!;
      expect(explanation).toBeTruthy();
      expect(correctOptionId).toBe(original.correctOptionId);
      expect(options).toEqual(expect.arrayContaining(original.options));
      expect(options.every((option) => Boolean(option.explanation))).toBe(true);
      expect(options.some((option) => option.id === correctOptionId)).toBe(true);
    }
  });
});
