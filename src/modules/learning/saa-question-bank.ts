import type { PracticeQuestion } from "./saa-data";
import { validateSaaBank } from "./saa-question-import";

let builtInBank: Promise<PracticeQuestion[]> | undefined;

export function loadBuiltInSaaBank(): Promise<PracticeQuestion[]> {
  builtInBank ??= fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/question-banks/aws-saa-c03.json`)
    .then(async (response) => {
      if (!response.ok) throw new Error(`Could not load SAA-C03 question bank (${response.status}).`);
      return validateSaaBank(await response.json());
    })
    .catch((error: unknown) => {
      builtInBank = undefined;
      throw error;
    });
  return builtInBank;
}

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
