import { z } from "zod";
import { labSlug } from "./lab-program-schema";
import type { LearningLab } from "./saa-data";

export const evidenceSchema = z.object({
  evidence: z.string().trim().min(1, "Ghi kết quả kiểm tra trước khi xác nhận.").max(6000),
  decision: z.string().trim().max(3000),
  inventory: z.string().trim().max(3000),
  mode: z.enum(["sandbox", "simulation"]),
});
const recordSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("study"), id: labSlug, complete: z.boolean() }),
  z.object({ kind: z.literal("started"), id: labSlug, startedAt: z.iso.datetime() }),
  z.object({ kind: z.literal("validation"), id: labSlug, data: evidenceSchema.nullable() }),
]);

export type LabEvidence = z.infer<typeof evidenceSchema>;
export type LabProgressRecord = z.infer<typeof recordSchema>;
export type LabProgress = Record<string, LabProgressRecord>;

export function labProgressPrefix(certificationId: string) {
  return `hands-on:${encodeURIComponent(certificationId)}:`;
}

export function labProgressKey({ kind, id }: LabProgressRecord) {
  return `${kind}:${id}`;
}

export function readLabProgress(certificationId: string, settings: { key: string; value: string }[]) {
  const prefix = labProgressPrefix(certificationId);
  const progress: LabProgress = {};
  let invalid = false;
  for (const { key, value } of settings) {
    try {
      const record = recordSchema.parse(JSON.parse(value));
      const expected = labProgressKey(record);
      if (key !== prefix + expected) {
        invalid = true;
        continue;
      }
      progress[expected] = record;
    } catch {
      invalid = true;
    }
  }
  return { progress, invalid };
}

export function theoryModuleDone(progress: LabProgress, moduleId: string) {
  const record = progress[`study:module-${moduleId}`];
  return record?.kind === "study" && record.complete;
}

export function labEvidence(progress: LabProgress, lab: LearningLab) {
  const record = progress[`validation:${lab.id}`]
    ?? progress[`validation:${lab.publication?.previousProgressId ?? lab.id}`];
  return record?.kind === "validation" ? record.data : undefined;
}

export function labStatus(progress: LabProgress, completed: ReadonlySet<string>, lab: LearningLab) {
  const evidence = labEvidence(progress, lab);
  if (evidence) return evidence.mode === "simulation" ? "Mô phỏng đã tự xác nhận" : "Sandbox đã tự xác nhận";
  if (completed.has(lab.id) || (lab.publication?.previousProgressId && completed.has(lab.publication.previousProgressId))) return "Đã đánh dấu hoàn thành";
  return progress[`started:${lab.id}`] || lab.journal?.trim() ? "Đang thực hành" : "Chưa bắt đầu";
}

export function labIsComplete(progress: LabProgress, completed: ReadonlySet<string>, lab: LearningLab) {
  return Boolean(labEvidence(progress, lab) || completed.has(lab.id)
    || (lab.publication?.previousProgressId && completed.has(lab.publication.previousProgressId)));
}
