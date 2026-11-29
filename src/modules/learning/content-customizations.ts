import { z } from "zod";
import type { TheoryModule } from "./domain";
import type { LearningLab } from "./saa-data";

export const lessonContentInput = z.object({
  title: z.string().trim().min(1, "Nhập tên bài học.").max(160),
  durationMinutes: z.number().int().min(5, "Thời lượng ít nhất là 5 phút.").max(240, "Thời lượng tối đa là 240 phút."),
  objective: z.string().trim().max(2000),
  markdown: z.string().max(50_000, "Nội dung tối đa 50.000 ký tự.").optional(),
  relatedLabIds: z.array(z.string().min(1).max(160)),
});

export const labContentInput = z.object({
  title: z.string().trim().min(1, "Nhập tên lab.").max(160),
  domain: z.string().trim().max(120),
  difficulty: z.enum(["Cơ bản", "Trung cấp", "Nâng cao"]),
  duration: z.string().trim().min(1, "Nhập thời lượng dự kiến.").max(40),
  services: z.array(z.string().trim().min(1).max(100)).max(20, "Nhập tối đa 20 dịch vụ hoặc công cụ."),
  objective: z.string().trim().min(1, "Nhập mục tiêu thực hành.").max(2000),
  scenario: z.string().trim().max(8000),
  steps: z.array(z.string().trim().min(1).max(1000)).max(60),
  markdown: z.string().max(50_000).optional(),
  region: z.string().trim().max(100),
  costNote: z.string().trim().max(1000),
}).refine(({ scenario, steps, markdown }) => Boolean(markdown?.trim() || (scenario && steps.length)),
  "Nhập nội dung Markdown hoặc điền tình huống và ít nhất một bước thực hành.");

const id = z.string().min(1).max(160);
const contentEditSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("lesson"), id, data: lessonContentInput }),
  z.object({ kind: z.literal("lab"), id, data: labContentInput }),
]);

export type ContentEdit = z.infer<typeof contentEditSchema>;
export type LessonContentInput = z.infer<typeof lessonContentInput>;
export type LabContentInput = z.infer<typeof labContentInput>;

export function contentEditPrefix(certificationId: string) {
  return `learning-content:${encodeURIComponent(certificationId)}:`;
}

export function contentEditKey(certificationId: string, kind: ContentEdit["kind"], id: string) {
  return `${contentEditPrefix(certificationId)}${kind}:${encodeURIComponent(id)}`;
}

export function readContentEdits(certificationId: string, records: { key: string; value: string }[]) {
  const edits: ContentEdit[] = [];
  let invalid = false;
  for (const record of records) {
    try {
      const edit = contentEditSchema.parse(JSON.parse(record.value));
      if (record.key !== contentEditKey(certificationId, edit.kind, edit.id)) throw new Error("Content edit key mismatch.");
      edits.push(edit);
    } catch {
      invalid = true;
    }
  }
  return { edits, invalid };
}

export function applyLessonEdits(modules: TheoryModule[], edits: ContentEdit[]): TheoryModule[] {
  const byId = new Map(edits.flatMap((edit) => edit.kind === "lesson" ? [[edit.id, edit.data] as const] : []));
  if (!byId.size) return modules;
  return modules.map((module) => ({
    ...module,
    lessons: module.lessons.map((lesson) => {
      const data = byId.get(lesson.id);
      if (!data) return lesson;
      return {
        ...lesson, title: data.title, durationMinutes: data.durationMinutes,
        objective: data.objective, relatedLabIds: data.relatedLabIds,
      };
    }),
  }));
}

export function applyLabEdits(defaults: LearningLab[], edits: ContentEdit[]): LearningLab[] {
  const labs = new Map(defaults.map((lab) => [lab.id, lab]));
  for (const edit of edits) {
    if (edit.kind !== "lab") continue;
    const original = labs.get(edit.id) ?? {
      id: edit.id, trackId: "personal", trackName: "Lab cá nhân", moduleCode: "personal",
      moduleName: "Thực hành tự tạo", sourceType: "original" as const, relatedQuestionIds: [],
    };
    labs.set(edit.id, { ...original, ...edit.data });
  }
  return [...labs.values()];
}
