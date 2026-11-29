import { z } from "zod";
import type { PracticeQuestion } from "./saa-data";

export const saaBankSetting = "imported-question-bank:aws-saa-c03";
const fileLimit = 10 * 1024 * 1024;
const bankLimit = 2000;
const domainNames = ["Bảo mật kiến trúc", "Kiến trúc có khả năng phục hồi", "Kiến trúc hiệu năng cao", "Kiến trúc tối ưu chi phí"];

const questionRow = z.object({
  id: z.number().int().positive(),
  stem: z.string(),
  prompt: z.string(),
  options: z.array(z.object({ key: z.string().min(1), text: z.string().min(1) })).min(2).max(7),
  answer: z.array(z.string().min(1)).min(1).max(7),
  choose: z.number().int().positive(),
  explanationOrig: z.string().optional(),
  html: z.boolean().optional(),
}).refine((row) => {
  const ids = new Set(row.options.map(({ key }) => key));
  return Boolean(row.stem.trim() || row.prompt.trim()) && ids.size === row.options.length &&
    row.choose === row.answer.length && new Set(row.answer).size === row.choose && row.answer.every((id) => ids.has(id));
});

const mainDocument = z.object({
  questions: z.array(questionRow).min(1).max(bankLimit),
  sets: z.array(z.object({ title: z.string(), questionIds: z.array(z.number()) })),
  twins: z.array(z.tuple([z.number(), z.number()])).optional(),
});
const subSets = z.object({ duplicates: z.array(z.tuple([z.number(), z.number()])).optional() });
const serviceIds = z.array(z.string().regex(/^[a-z0-9-]+$/));
const metadata = z.array(z.object({ id: z.number(), domain: z.number().int().min(1).max(4), services: serviceIds.optional() }));
const translation = z.array(z.object({
  id: z.number(),
  explanationVi: z.string().optional(),
  options: z.array(z.object({ key: z.string(), reason: z.string().optional() })).optional(),
}));
const rows = z.array(questionRow).min(1).max(bankLimit);
const importedBank = z.array(z.object({
  id: z.string().regex(/^saa-(sub|main|external)-\d+$/),
  domain: z.string().min(1),
  collection: z.string().min(1),
  serviceIds: serviceIds.optional(),
  prompt: z.string().min(1),
  promptVi: z.string().trim().min(1).optional(),
  correctOptionId: z.string().min(1),
  correctOptionIds: z.array(z.string().min(1)).min(1).max(7),
  explanation: z.string(),
  explanationImages: z.array(z.url({ protocol: /^https$/ })).optional(),
  duplicateOf: z.string().regex(/^saa-(sub|main|external)-\d+$/).optional(),
  options: z.array(z.object({
    id: z.string().min(1), text: z.string().min(1), explanation: z.string().optional(),
    translationVi: z.string().trim().min(1).optional(),
  })).min(2).max(7),
}).refine((q) => {
  const ids = new Set(q.options.map(({ id }) => id));
  return ids.size === q.options.length && q.correctOptionIds[0] === q.correctOptionId &&
    new Set(q.correctOptionIds).size === q.correctOptionIds.length && q.correctOptionIds.every((id) => ids.has(id));
})).max(bankLimit).refine((questions) => new Set(questions.map(({ id }) => id)).size === questions.length);

export function readSavedSaaBank(value?: string): PracticeQuestion[] {
  return value ? validateSaaBank(JSON.parse(value)) : [];
}

export function validateSaaBank(data: unknown): PracticeQuestion[] {
  return importedBank.parse(data);
}

export async function parseSaaDirectory(files: Iterable<Pick<File, "webkitRelativePath" | "size" | "text">>): Promise<PracticeQuestion[]> {
  const documents = new Map<string, unknown>();
  const supported = /^(?:questions\.json|main\.json|sets\.json|external\/aws_quiz_final\.json|(?:(?:vi|meta)\/q[\d-]+|(?:main-vi|main-meta)\/pt[\d_]+|external-vi\/aws_quiz_final\/q[\d-]+)\.json)$/;
  for (const file of files) {
    const path = file.webkitRelativePath.match(/(?:^|\/)data\/(.+)$/)?.[1];
    if (!path || !supported.test(path)) continue;
    if (file.size > fileLimit || documents.has(path)) throw new Error(`Không thể nhập tệp ${path}.`);
    try {
      documents.set(path, JSON.parse(await file.text()));
    } catch {
      throw new Error(`Tệp ${path} không phải JSON hợp lệ.`);
    }
  }

  const questions: PracticeQuestion[] = [];
  for (const [path, source, collection, metaFolder, viFolder] of [
    ["questions.json", "sub", "Ngân hàng Sub", "meta/", "vi/"],
    ["main.json", "main", "Ngân hàng Main", "main-meta/", "main-vi/"],
    ["external/aws_quiz_final.json", "external", "Bộ bổ sung", "", "external-vi/"],
  ] as const) {
    if (!documents.has(path)) continue;
    const data = documents.get(path);
    const main = source === "main" ? mainDocument.parse(data) : undefined;
    const original = main?.questions ?? (source === "external" ? z.object({ questions: rows }).parse(data).questions : rows.parse(data));
    const duplicates = source === "sub" && documents.has("sets.json")
      ? subSets.parse(documents.get("sets.json")).duplicates?.map(([a, b]) => [Math.min(a, b), Math.max(a, b)] as const)
      : main?.twins;
    const canonicalById = new Map(duplicates?.map(([originalId, duplicateId]) => [duplicateId, originalId]));
    const rowById = new Map(original.map((row) => [row.id, row]));
    const metadataById = new Map([...documents.entries()].filter(([key]) => metaFolder && key.startsWith(metaFolder))
      .flatMap(([, blob]) => metadata.parse(blob)).map((entry) => [entry.id, entry]));
    const viById = new Map([...documents.entries()].filter(([key]) => key.startsWith(viFolder))
      .flatMap(([, blob]) => translation.parse(blob)).map((entry) => [entry.id, entry]));
    const setById = new Map(main?.sets.flatMap((set) => set.questionIds.map((id) => [id, set.title] as const)));
    for (const row of original) {
      const canonical = rowById.get(canonicalById.get(row.id) ?? row.id);
      const meta = metadataById.get(row.id) ?? (canonical && metadataById.get(canonical.id));
      const directTranslation = viById.get(row.id);
      const vi = directTranslation ?? (canonical && viById.get(canonical.id));
      const sourceText = row.html ? htmlToText : (value: string) => value.trim();
      const explanation = row.explanationOrig ?? "";
      const explanationImages = row.html ? extractExplanationImages(explanation) : [];
      questions.push({
        id: `saa-${source}-${row.id}`,
        domain: meta ? domainNames[meta.domain - 1] : "Chủ đề tổng hợp",
        collection: setById.get(row.id) ?? collection,
        ...(meta?.services?.length ? { serviceIds: [...new Set(meta.services)] } : {}),
        prompt: [sourceText(row.stem), sourceText(row.prompt)].filter(Boolean).join("\n\n"),
        correctOptionId: row.answer[0],
        correctOptionIds: row.answer,
        explanation: vi?.explanationVi?.trim() || sourceText(explanation),
        ...(explanationImages.length ? { explanationImages } : {}),
        ...(canonical && canonical.id !== row.id ? { duplicateOf: `saa-${source}-${canonical.id}` } : {}),
        options: row.options.map(({ key, text }) => {
          const optionText = sourceText(text);
          const translatedKey = directTranslation ? key : canonical?.options.find((option) => sourceText(option.text) === optionText)?.key;
          return { id: key, text: optionText, explanation: vi?.options?.find((option) => option.key === translatedKey)?.reason };
        }),
      });
    }
  }
  if (!questions.length) throw new Error("Chọn thư mục aws-saa-c03 hoặc thư mục data chứa ngân hàng câu hỏi.");
  return importedBank.parse(questions);
}

function htmlToText(html: string): string {
  const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'", nbsp: " " };
  return html
    .replace(/<(script|style|button|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<\/(?:p|div|li|pre|h[1-6])>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&([\w#]+);/g, (entity, key: string) => entities[key] ?? entity)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractExplanationImages(html: string): string[] {
  const urls = [...html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/gi)].map((match) => match[1]);
  return [...new Set(urls.filter((url) => URL.canParse(url) && new URL(url).protocol === "https:"))];
}
