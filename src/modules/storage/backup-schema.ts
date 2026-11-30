import { z } from "zod";
import { materialFileSchema, maximumMaterialSizeBytes } from "../materials/validation";
import { certificationRecordSchema } from "../certifications/workspace-schemas";

const theoryLessonSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(160),
  durationMinutes: z.number().int().min(5).max(240),
  objective: z.string().max(2000),
  relatedLabIds: z.array(z.string()),
  topicId: z.string().min(1).optional(),
});

const theoryModuleSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(120),
  summary: z.string().max(240),
  topics: z.array(z.object({ id: z.string().min(1), title: z.string().min(1).max(120) })).optional(),
  lessons: z.array(theoryLessonSchema),
});

const quizAnswersSchema = z.record(z.string(), z.union([z.string(), z.array(z.string()).min(1).max(7)]));

const workspaceSchema = z.object({
  certificationId: z.string().min(1),
  completedLabIds: z.array(z.string()),
  practiceAnswers: quizAnswersSchema,
  bookmarkedQuestionIds: z.array(z.string().min(1)).optional(),
  questionAnnotations: z.record(z.string(), z.object({
    note: z.string().max(4000),
    highlights: z.array(z.object({
      field: z.string().min(1),
      start: z.number().int().min(0),
      end: z.number().int().positive(),
    }).refine(({ start, end }) => end > start)).max(40),
  })).optional(),
  lastExamScore: z.number().min(0).max(100).nullable(),
  modules: z.array(theoryModuleSchema),
  completedLessonIds: z.array(z.string()),
  updatedAt: z.string().datetime(),
});

function decodedBase64Size(value: string): number | undefined {
  if (value.length % 4 !== 0) return undefined;
  const padding = value.endsWith("==") ? 2 : value.endsWith("=") ? 1 : 0;
  if (/[^A-Za-z0-9+/]/.test(value.slice(0, value.length - padding))) return undefined;
  return (value.length / 4) * 3 - padding;
}

const materialSchema = z.object({
  id: z.string().min(1),
  certificationId: z.string().min(1),
  labId: z.string().min(1).max(160).optional(),
  title: z.string().trim().min(1).max(160),
  source: z.enum(["upload", "link"]),
  createdAt: z.string().datetime(),
  fileName: z.string().max(255).optional(),
  mimeType: z.string().max(120).optional(),
  size: z.number().int().min(0).max(maximumMaterialSizeBytes).optional(),
  url: z.string().url().max(2048).optional(),
  fileData: z.string().max(Math.ceil(maximumMaterialSizeBytes / 3) * 4).optional(),
}).superRefine((material, context) => {
  if (material.source === "upload" && (!material.fileName || !material.mimeType || material.size === undefined || !material.fileData)) {
    context.addIssue({ code: "custom", message: "Tệp đính kèm trong bản sao lưu bị thiếu dữ liệu." });
  }
  if (material.source === "upload" && material.fileName && material.mimeType && material.size !== undefined) {
    const file = materialFileSchema.safeParse({ name: material.fileName, type: material.mimeType, size: material.size });
    if (!file.success) context.addIssue({ code: "custom", message: "Định dạng file trong bản sao lưu không được hỗ trợ." });
  }
  if (material.fileData !== undefined) {
    const decodedSize = decodedBase64Size(material.fileData);
    if (decodedSize === undefined) {
      context.addIssue({ code: "custom", path: ["fileData"], message: "Dữ liệu tệp đính kèm không hợp lệ." });
    } else if (decodedSize > maximumMaterialSizeBytes) {
      context.addIssue({ code: "custom", path: ["fileData"], message: "Tệp đính kèm vượt quá giới hạn 20 MB." });
    } else if (material.size !== undefined && decodedSize !== material.size) {
      context.addIssue({ code: "custom", path: ["size"], message: "Dung lượng file trong bản sao lưu không khớp." });
    }
  }
  if (material.source === "link" && (!material.url || material.fileData !== undefined)) {
    context.addIssue({ code: "custom", message: "Liên kết tài liệu trong bản sao lưu không hợp lệ." });
  }
  if (material.url) {
    if (!/^https?:\/\//i.test(material.url)) {
      context.addIssue({ code: "custom", message: "Chỉ chấp nhận liên kết HTTP hoặc HTTPS." });
    }
  }
});

export const learningBackupSchema = z.object({
  format: z.literal("certification-hub-backup"),
  version: z.literal(1),
  exportedAt: z.string().datetime(),
  certifications: z.array(certificationRecordSchema),
  workspaces: z.array(workspaceSchema),
  notes: z.array(z.object({
    id: z.string().min(1),
    certificationId: z.string().min(1),
    lessonId: z.string().min(1),
    content: z.string().max(50_000),
    updatedAt: z.string().datetime(),
  })),
  materials: z.array(materialSchema),
  flashcards: z.array(z.object({
    id: z.string().min(1),
    certificationId: z.string().min(1),
    front: z.string().min(1).max(10_000),
    back: z.string().min(1).max(10_000),
    createdAt: z.string().datetime(),
    updatedAt: z.string().datetime(),
  })),
  examResults: z.array(z.object({
    id: z.string().min(1),
    certificationId: z.string().min(1),
    correct: z.number().int().min(0),
    total: z.number().int().positive(),
    percentage: z.number().min(0).max(100),
    completedAt: z.string().datetime(),
    review: z.object({
      questions: z.array(z.object({
        id: z.string().min(1),
        optionIds: z.array(z.string().min(1)).min(2),
      })).min(1).max(200),
      answers: quizAnswersSchema,
      flaggedIds: z.array(z.string()),
    }).optional(),
  })),
  settings: z.array(z.object({
    key: z.string().min(1),
    value: z.string(),
  })),
});

export type ParsedLearningBackup = z.infer<typeof learningBackupSchema>;
