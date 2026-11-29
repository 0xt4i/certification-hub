import { z } from "zod";
import { getQuestionBankUrl } from "./content-registry";
import { contentLanguageSchema } from "./question-language";
import type { PracticeQuestion } from "./saa-data";

const identifier = z.string().min(1);
const question = z.object({
  id: identifier,
  domain: z.string().min(1),
  origin: z.enum(["original", "lab-derived"]).optional(),
  prompt: z.string().min(1),
  promptVi: z.string().min(1).optional(),
  sourceLanguage: contentLanguageSchema.optional(),
  translations: z.record(contentLanguageSchema, z.object({
    prompt: z.string().trim().min(1),
    options: z.record(identifier, z.string().trim().min(1)),
  })).optional(),
  options: z.array(z.object({
    id: identifier,
    text: z.string().min(1),
    explanation: z.string().optional(),
    translationVi: z.string().min(1).optional(),
  })).min(2).max(7),
  correctOptionId: identifier,
  correctOptionIds: z.array(identifier).min(1).max(7).optional(),
  collection: z.string().min(1).optional(),
  serviceIds: z.array(z.string().regex(/^[a-z0-9-]+$/)).optional(),
  explanation: z.string(),
  explanationImages: z.array(z.url({ protocol: /^https$/ })).optional(),
  duplicateOf: identifier.optional(),
  summary: z.string().optional(),
  keywords: z.array(z.string().min(1)).min(1).optional(),
}).refine(({ options, correctOptionId, correctOptionIds, translations }) => {
  const optionIds = new Set(options.map(({ id }) => id));
  const answerIds = correctOptionIds ?? [correctOptionId];
  return optionIds.size === options.length && answerIds[0] === correctOptionId &&
    new Set(answerIds).size === answerIds.length && answerIds.every((id) => optionIds.has(id)) &&
    Object.values(translations ?? {}).every(({ options }) =>
      Object.keys(options).length === optionIds.size && Object.keys(options).every((id) => optionIds.has(id)));
}, "Invalid question options, answer key, or translations.");

export const questionBankSchema = z.array(question).min(1).refine((questions) =>
  new Set(questions.map(({ id }) => id)).size === questions.length, "Duplicate question IDs.");

const banks = new Map<string, Promise<PracticeQuestion[]>>();

export function loadBuiltInQuestionBank(certificationId: string): Promise<PracticeQuestion[]> {
  const url = getQuestionBankUrl(certificationId);
  if (!url) return Promise.resolve([]);
  const cached = banks.get(url);
  if (cached) return cached;

  const bank = fetch(url).then(async (response) => {
    if (!response.ok) throw new Error(`Could not load question bank for ${certificationId} (${response.status}).`);
    return questionBankSchema.parse(await response.json());
  }).catch((error: unknown) => {
    banks.delete(url);
    throw error;
  });
  banks.set(url, bank);
  return bank;
}
