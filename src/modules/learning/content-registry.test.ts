import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { claudeArchitectCertificationId, claudeDeveloperCertificationId, claudeDeveloperProfessionalCertificationId, saaCertificationId } from "../certifications/catalog";
import { getLearningContent, getQuestionBankUrl } from "./content-registry";
import { loadBuiltInQuestionBank, questionBankSchema } from "./question-bank";
import { randomizeQuestions, restoreExamQuestions } from "./quiz-session";
import { saaLabs, scoreQuestions } from "./saa-data";
import { saaTheoryModules } from "./saa-theory";

function readBank(certificationId: string) {
  const file = readFileSync(new URL(`../../../public/question-banks/${certificationId}.json`, import.meta.url), "utf8");
  return questionBankSchema.parse(JSON.parse(file));
}

describe("getLearningContent", () => {
  it("returns SAA labs, lessons and assessment settings", () => {
    expect(getLearningContent(saaCertificationId)).toEqual({
      labs: saaLabs,
      modules: saaTheoryModules,
      assessment: { examSize: 65, durationSeconds: 7800, shuffleOptions: true, studyModes: true },
    });
  });

  it.each(["custom-certification", "constructor", "__proto__"])("returns an empty workspace for unseeded certification %s", (id) => {
    expect(getLearningContent(id)).toEqual({
      labs: [],
      modules: [],
    });
  });

  it("samples 53 distinct Claude questions and preserves the answer key after shuffling", () => {
    const questions = readBank(claudeDeveloperCertificationId);
    const { assessment } = getLearningContent(claudeDeveloperCertificationId);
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
    const questions = readBank(claudeArchitectCertificationId);
    const { assessment } = getLearningContent(claudeArchitectCertificationId);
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

describe("built-in question assets", () => {
  it.each([
    [saaCertificationId, 1345],
    [claudeDeveloperCertificationId, 95],
    [claudeArchitectCertificationId, 166],
    [claudeDeveloperProfessionalCertificationId, 420],
  ] as const)("serves a valid %s question bank using the certification ID", (id, count) => {
    expect(getQuestionBankUrl(id)?.endsWith(`/question-banks/${id}.json`)).toBe(true);
    expect(readBank(id)).toHaveLength(count);
  });

  it.each([claudeDeveloperCertificationId, claudeArchitectCertificationId])(
    "pairs Vietnamese question and option translations with every %s question",
    (id) => {
      for (const question of readBank(id)) {
        expect(question.promptVi?.trim(), question.id).toBeTruthy();
        expect(question.options.every(({ translationVi }) => translationVi?.trim()), question.id).toBe(true);
        expect(question.explanation.trim(), question.id).not.toBe("");
        expect(question.keywords?.length ?? 0, question.id).toBeGreaterThanOrEqual(2);
      }
    },
  );

  it("pairs Vietnamese question and option translations with every SAA-C03 question", () => {
    for (const question of readBank(saaCertificationId)) {
      expect(question.promptVi?.trim(), question.id).toBeTruthy();
      expect(question.options.every(({ translationVi }) => translationVi?.trim()), question.id).toBe(true);
    }
  });

  it("retries a failed fetch, shares requests and skips unseeded certifications", async () => {
    const questions = readBank(claudeDeveloperCertificationId);
    const request = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json(questions));
    vi.stubGlobal("fetch", request);
    try {
      await expect(loadBuiltInQuestionBank("custom-certification")).resolves.toEqual([]);
      expect(request).not.toHaveBeenCalled();
      await expect(loadBuiltInQuestionBank(claudeDeveloperCertificationId)).rejects.toThrow("503");
      const pending = loadBuiltInQuestionBank(claudeDeveloperCertificationId);
      expect(loadBuiltInQuestionBank(claudeDeveloperCertificationId)).toBe(pending);
      await expect(pending).resolves.toEqual(questions);
      expect(request).toHaveBeenCalledTimes(2);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
