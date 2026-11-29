import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { combineSaaBanks, createSaaExamPool } from "./saa-question-bank";
import { mergeSaaBanks, parseSaaDirectory, readSavedSaaBank } from "./saa-question-import";
import { isQuestionAnswered, scoreQuestions, toggleQuestionAnswer } from "./saa-data";
import type { QuizAnswers } from "./saa-data";

const sourceRow = {
  id: 7, stem: "Read a private report.", prompt: "Which actions meet the requirements?",
  options: [{ key: "A", text: "First" }, { key: "B", text: "Second" }, { key: "C", text: "Third" }],
  answer: ["A", "C"], choose: 2, explanationOrig: "Original explanation.",
};

function sourceFile(path: string, content: unknown) {
  const text = JSON.stringify(content);
  return { webkitRelativePath: `aws-saa-c03/data/${path}`, size: text.length, text: async () => text };
}

describe("the SAA question-bank import", () => {
  it("ships every source record while excluding known duplicates from mock exams", () => {
    const bank = readSavedSaaBank(readFileSync("public/question-banks/aws-saa-c03.json", "utf8"));
    expect(bank).toHaveLength(1345);
    expect(bank.filter(({ id }) => id.startsWith("saa-sub-"))).toHaveLength(500);
    expect(bank.filter(({ id }) => id.startsWith("saa-main-"))).toHaveLength(780);
    expect(bank.filter(({ id }) => id.startsWith("saa-external-"))).toHaveLength(65);
    expect(bank.filter(({ duplicateOf }) => duplicateOf)).toHaveLength(394);
    const pool = createSaaExamPool(bank);
    expect(pool.length).toBeGreaterThanOrEqual(65);
    expect(pool.every(({ duplicateOf }) => !duplicateOf)).toBe(true);

    const original = bank.find(({ id }) => id === "saa-main-10101")!;
    const duplicate = bank.find(({ duplicateOf }) => duplicateOf === original.id)!;
    expect(original.explanationImages?.[0]).toMatch(/^https:\/\//);
    expect(duplicate.domain).toBe(original.domain);
    expect(duplicate.explanation).toBe(original.explanation);
    for (const option of duplicate.options) {
      expect(option.explanation).toBe(original.options.find(({ text }) => text === option.text)?.explanation);
    }
    const oldImport = { ...original, prompt: "Previously imported question" };
    const extraQuestion = { ...original, id: "saa-main-20000" };
    const merged = combineSaaBanks(bank, [oldImport, extraQuestion]);
    expect(merged.find(({ id }) => id === original.id)).toBe(original);
    expect(merged.at(-1)).toBe(extraQuestion);
  });

  it("namespaces source IDs, attaches the topic and prefers an available Vietnamese explanation", async () => {
    const result = await parseSaaDirectory([
      sourceFile("questions.json", [sourceRow]),
      sourceFile("external/aws_quiz_final.json", { questions: [sourceRow] }),
      sourceFile("meta/q001-025.json", [{ id: 7, domain: 1 }]),
      sourceFile("vi/q001-025.json", [{ id: 7, explanationVi: "Lời giải tiếng Việt." }]),
    ]);
    expect(result.map(({ id }) => id)).toEqual(["saa-sub-7", "saa-external-7"]);
    expect(result[0]).toMatchObject({ domain: "Bảo mật kiến trúc", explanation: "Lời giải tiếng Việt." });
    expect(result[1].explanation).toBe("Original explanation.");
    expect(readSavedSaaBank(JSON.stringify(mergeSaaBanks(result, result)))).toEqual(result);
  });

  it("rejects a source row whose answer is not one of its choices", async () => {
    await expect(parseSaaDirectory([sourceFile("questions.json", [{ ...sourceRow, answer: ["A", "D"] }])])).rejects.toThrow();
  });

  it("scores a multiple-response question only when all correct options are selected", async () => {
    const [question] = await parseSaaDirectory([sourceFile("questions.json", [sourceRow])]);
    let answers: QuizAnswers = toggleQuestionAnswer({}, question, "C");
    expect(isQuestionAnswered(question, answers[question.id])).toBe(false);
    expect(scoreQuestions([question], answers).correct).toBe(0);
    answers = toggleQuestionAnswer(answers, question, "A");
    expect(isQuestionAnswered(question, answers[question.id])).toBe(true);
    expect(scoreQuestions([question], answers).correct).toBe(1);
    answers = toggleQuestionAnswer(toggleQuestionAnswer(answers, question, "A"), question, "B");
    expect(scoreQuestions([question], answers).correct).toBe(0);
  });
});
