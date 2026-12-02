import { z } from "zod";

export const studyTaskInputSchema = z.object({
  title: z.string().trim().min(1, "Nhập nội dung buổi học.").max(160),
  date: z.iso.date("Chọn ngày học hợp lệ."),
});

export const studyPlanSchema = z.array(studyTaskInputSchema.extend({
  id: z.string().uuid(),
  done: z.boolean(),
}));

export type StudyTask = z.infer<typeof studyPlanSchema>[number];

export function studyPlanKey(certificationId: string) {
  return `studyPlan:${certificationId}`;
}

export function parseStudyPlan(value: string | undefined): StudyTask[] {
  if (!value) return [];
  return studyPlanSchema.parse(JSON.parse(value));
}

export function formatStudyDate(date: string, locale = "vi-VN") {
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}
