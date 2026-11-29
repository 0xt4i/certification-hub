import type { PracticeQuestion } from "./saa-data";

export function combineSaaBanks(builtIn: PracticeQuestion[], imported: PracticeQuestion[]): PracticeQuestion[] {
  if (!imported.length) return builtIn;
  const builtInIds = new Set(builtIn.map(({ id }) => id));
  return [...builtIn, ...imported.filter(({ id }) => !builtInIds.has(id))];
}

export function createSaaExamPool(questions: PracticeQuestion[]): PracticeQuestion[] {
  const ids = new Set(questions.map(({ id }) => id));
  const prompts = new Set<string>();
  return questions.filter((question) => {
    if (question.duplicateOf && ids.has(question.duplicateOf)) return false;
    const prompt = question.prompt.toLowerCase().replace(/\s+/g, " ");
    if (prompts.has(prompt)) return false;
    prompts.add(prompt);
    return true;
  });
}
