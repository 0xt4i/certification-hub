import type { PracticeQuestion } from "./saa-data";
import type { ExamResult } from "../certifications/domain";

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

export function randomizeQuestions(
  questions: readonly PracticeQuestion[],
  { limit = questions.length, shuffleOptions = true, random = Math.random } = {},
): PracticeQuestion[] {
  const selected = shuffled(questions, random).slice(0, limit);
  return shuffleOptions
    ? selected.map((question) => ({ ...question, options: shuffled(question.options, random) }))
    : selected;
}

export function createExamSession(questions: readonly PracticeQuestion[], limit: number, shuffleOptions: boolean) {
  return { questions: randomizeQuestions(questions, { limit, shuffleOptions }), startedAt: Date.now() };
}

export function restoreExamQuestions(questions: readonly PracticeQuestion[], review: NonNullable<ExamResult["review"]>) {
  const bank = new Map(questions.map((question) => [question.id, question]));
  if (new Set(review.questions.map(({ id }) => id)).size !== review.questions.length) return;

  const restored: PracticeQuestion[] = [];
  for (const { id, optionIds } of review.questions) {
    const question = bank.get(id);
    if (!question || optionIds.length !== question.options.length || new Set(optionIds).size !== optionIds.length) return;
    const options = optionIds.flatMap((optionId) => question.options.find((option) => option.id === optionId) ?? []);
    if (options.length !== optionIds.length) return;
    restored.push({ ...question, options });
  }
  return restored;
}
