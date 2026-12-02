import { z } from "zod";

export const labSlug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const description = z.string().trim().min(1).max(2000);
const url = z.httpUrl();
const ids = z.array(labSlug).default([]);
const order = z.int().nonnegative().default(100);

export const programProperties = z.object({
  title: z.string().trim().min(1).max(160), description, referenceUrl: url.optional(),
});
export const moduleProperties = programProperties.omit({ referenceUrl: true }).extend({
  id: labSlug, order, theoryUrl: url.optional(),
});
export const labProperties = programProperties.omit({ referenceUrl: true }).extend({
  id: labSlug,
  moduleId: labSlug.optional(),
  type: z.enum(["hands-on", "integration", "capstone"]),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  estimatedMinutes: z.int().min(5).max(600),
  mode: z.enum(["sandbox", "simulation", "either"]).default("either"),
  awsServices: z.array(z.string().trim().min(1).max(100)).max(20).default([]),
  prerequisites: ids,
  draft: z.boolean().default(false),
  order,
  previousProgressId: labSlug.optional(),
  relatedQuestionIds: z.array(z.string().trim().min(1)).default([]),
  sourceUrl: url.optional(),
  legacyGroup: z.object({ trackId: labSlug, trackName: z.string(), moduleCode: labSlug, moduleName: z.string(), domain: z.string() }).optional(),
  sourceType: z.enum(["original", "community-reference"]).optional(),
  region: z.string().optional(),
  costNote: z.string().optional(),
});
export const translatedLabProperties = programProperties.omit({ referenceUrl: true }).extend({ costNote: z.string().optional() });

export type TranslatedLabText = z.infer<typeof translatedLabProperties> & { markdown: string; documentPath: string };
export type LabModule = z.infer<typeof moduleProperties> & {
  markdown: string; documentPath: string; english?: TranslatedLabText;
};
export type LabProgram = z.infer<typeof programProperties> & {
  english?: Pick<TranslatedLabText, "title" | "description">;
  modules: LabModule[];
};
export type LabPublication = Pick<z.infer<typeof labProperties>,
  "type" | "moduleId" | "prerequisites" | "estimatedMinutes" | "mode" | "previousProgressId"> & {
  documentPath: string;
  englishPath?: string;
  legacyPath?: string;
};

export function markdownAnchor(title: string, used: Set<string>) {
  const slug = title.toLowerCase().normalize("NFD").replace(/\p{Mark}/gu, "")
    .replaceAll("đ", "d").replace(/[^\p{Letter}\p{Number}]+/gu, "-").replace(/^-|-$/g, "");
  const base = slug || "section";
  let id = base;
  for (let suffix = 2; used.has(id); suffix += 1) id = `${base}-${suffix}`;
  used.add(id);
  return id;
}
