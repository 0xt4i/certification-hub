import { z } from "zod";

export const customCertificationInputSchema = z.object({
  vendor: z.string().trim().min(1, "Nhập tên vendor.").max(100),
  name: z.string().trim().min(1, "Nhập tên chứng chỉ.").max(160),
  examCode: z.string().trim().max(40),
  level: z.string().trim().max(60),
  description: z.string().trim().max(500),
});

export const certificationRecordSchema = customCertificationInputSchema.extend({
  id: z.string().min(1).max(100),
  vendor: z.string().trim().min(1).max(100),
  name: z.string().trim().min(1).max(160),
  isBuiltIn: z.boolean(),
  createdAt: z.string().datetime().optional(),
});
